import type { PayloadMessage, ChatRequest, Image2Content, ModelConfig } from '@/types'
import { quotaService } from './quotaService'
import { modelSettingsService } from './modelSettingsService'

// API endpoint - can be configured via environment variable
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

/**
 * 获取请求头（如果部署者配置了 ACCESS_PASSWORD，可在本地保存后附带）
 */
function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  const password = quotaService.getAccessPassword()
  if (password) {
    headers['X-Access-Password'] = password
  }
  return headers
}

function ensureTextModelConfig() {
  const modelConfig = modelSettingsService.getTextConfig()
  if (!modelConfig.apiKey || !modelConfig.baseUrl || !modelConfig.modelId) {
    throw new Error('请先在模型设置中添加 API Key 和模型')
  }
  return modelConfig
}

function ensureImageModelConfig() {
  const imageConfig = modelSettingsService.getImageConfig()
  if (!imageConfig.apiKey || !imageConfig.baseUrl || !imageConfig.modelId) {
    throw new Error('该厂商暂未配置图片生成接口，请单独设置图片模型')
  }
  return imageConfig
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const data = await response.json()
    return data.error || fallback
  } catch {
    try {
      const text = await response.text()
      return text || fallback
    } catch {
      return fallback
    }
  }
}

interface ParseUrlResponse {
  success: boolean
  data?: {
    title: string
    content: string
    excerpt: string
    siteName: string
    url: string
  }
  error?: string
}

/**
 * Parse SSE data line and extract content
 */
function parseSSELine(line: string): string | null {
  let data = line

  // Handle SSE format (data: prefix)
  if (line.startsWith('data: ')) {
    data = line.slice(6)
  }

  if (data === '[DONE]') return null

  try {
    const parsed = JSON.parse(data)
    // Handle OpenAI format
    if (parsed.choices?.[0]?.delta?.content) {
      return parsed.choices[0].delta.content
    }
    // Handle simple format
    if (parsed.content) {
      return parsed.content
    }
    // Handle text field
    if (parsed.text) {
      return parsed.text
    }
  } catch {
    // Not JSON, return raw data if it has content
    if (data.trim()) {
      return data
    }
  }
  return null
}

/**
 * AI Service for communicating with the backend
 */
export const aiService = {
  /**
   * Send chat messages to AI and get response (non-streaming)
   */
  async chat(messages: PayloadMessage[]): Promise<string> {
    const modelConfig = ensureTextModelConfig()

    const request: ChatRequest = { messages, modelConfig }

    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      throw new Error(await readErrorMessage(response, '生成失败'))
    }

    const data = await response.json()
    return data.content || data.message || ''
  },

  /**
   * Stream chat response with SSE support
   * @param messages - The messages to send
   * @param onChunk - Callback for each content chunk
   * @param onComplete - Optional callback when streaming completes
   * @returns The full accumulated content
   */
  async streamChat(
    messages: PayloadMessage[],
    onChunk: (chunk: string, accumulated: string) => void,
    onComplete?: (content: string) => void
  ): Promise<string> {
    const modelConfig = ensureTextModelConfig()

    const request: ChatRequest = { messages, stream: true, modelConfig }

    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      throw new Error(await readErrorMessage(response, '生成失败'))
    }

    const reader = response.body?.getReader()
    if (!reader) {
      throw new Error('无法读取生成结果')
    }

    const decoder = new TextDecoder()
    let fullContent = ''
    let buffer = ''

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })

        // Process complete lines
        const lines = buffer.split('\n')
        buffer = lines.pop() || '' // Keep incomplete line in buffer

        for (const line of lines) {
          const trimmedLine = line.trim()
          if (!trimmedLine) continue

          const content = parseSSELine(trimmedLine)
          if (content) {
            fullContent += content
            onChunk(content, fullContent)
          }
        }
      }

      // Process remaining buffer
      if (buffer.trim()) {
        const content = parseSSELine(buffer.trim())
        if (content) {
          fullContent += content
          onChunk(content, fullContent)
        }
      }
    } finally {
      reader.releaseLock()
    }

    onComplete?.(fullContent)
    return fullContent
  },

  /**
   * Parse URL content and convert to markdown
   */
  async parseUrl(url: string): Promise<ParseUrlResponse> {
    const response = await fetch(`${API_BASE_URL}/parse-url`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ url }),
    })

    const data: ParseUrlResponse = await response.json()

    if (!response.ok || !data.success) {
      throw new Error(data.error || '解析URL失败')
    }

    return data
  },

  async generateImage2(prompt: string, referenceImages: string[] = []): Promise<Image2Content> {
    const imageConfig = ensureImageModelConfig()

    const response = await fetch(`${API_BASE_URL}/image2`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ prompt, referenceImages, imageConfig }),
    })

    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.error || '图片生成失败')
    }

    return data as Image2Content
  },

  async testTextModel(modelConfig: ModelConfig): Promise<string> {
    const request: ChatRequest = {
      modelConfig,
      messages: [
        { role: 'system', content: '你是一个连接测试助手。' },
        { role: 'user', content: '请只回复 OK' },
      ],
      stream: false,
    }

    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      throw new Error(await readErrorMessage(response, '连接测试失败'))
    }

    const data = await response.json()
    return data.content || data.message || 'OK'
  },

  async refreshModels(modelConfig: ModelConfig): Promise<string[]> {
    const response = await fetch(`${API_BASE_URL}/models`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ modelConfig }),
    })

    if (!response.ok) {
      throw new Error(await readErrorMessage(response, '刷新模型列表失败'))
    }

    const data = await response.json() as { models?: string[] }
    return data.models || []
  },
}
