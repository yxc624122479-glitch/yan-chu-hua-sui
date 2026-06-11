export interface Env {
  ACCESS_PASSWORD?: string
  VITE_DAILY_QUOTA?: string
}

export type ModelProtocol = 'openai-compatible' | 'anthropic'

export interface ModelConfig {
  providerId: string
  protocol: ModelProtocol
  baseUrl: string
  modelId: string
  apiKey: string
}

export interface ImageModelConfig {
  providerId: string
  baseUrl: string
  modelId: string
  apiKey: string
  imageSize: string
}

export interface Message {
  role: 'system' | 'user' | 'assistant'
  content: string | ContentPart[]
}

export interface ContentPart {
  type: 'text' | 'image_url'
  text?: string
  image_url?: { url: string }
}

export interface AnthropicContentPart {
  type: 'text' | 'image'
  text?: string
  source?: {
    type: 'base64'
    media_type: string
    data: string
  }
}

export interface ChatRequest {
  messages: Message[]
  stream?: boolean
  modelConfig?: ModelConfig
}

export interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string
    }
  }>
}

export interface AnthropicResponse {
  content: Array<{
    type: string
    text: string
  }>
}
