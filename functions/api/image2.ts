import { corsHeaders } from './_shared/cors'
import { validateAccessPassword } from './_shared/auth'
import type { Env, ImageModelConfig } from './_shared/types'
import { readProviderError, resolveImageModelConfig } from './_shared/model-config'

interface PagesContext {
  request: Request
  env: Env
}

interface Image2Request {
  prompt: string
  referenceImages?: string[]
  imageConfig?: ImageModelConfig
}

interface ImageResponseItem {
  b64_json?: string
  url?: string
  revised_prompt?: string
}

interface ImageResponse {
  data?: ImageResponseItem[]
}

export const onRequestOptions: PagesFunction<Env> = async () => {
  return new Response(null, { headers: corsHeaders })
}

function dataUrlToBlob(dataUrl: string): Blob {
  const match = dataUrl.match(/^data:(image\/[^;]+);base64,(.+)$/)
  if (!match) {
    throw new Error('参考图片格式无效，请上传 PNG、JPEG、GIF 或 WebP 图片')
  }

  const binary = atob(match[2])
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new Blob([bytes], { type: match[1] })
}

function normalizeImageResult(data: ImageResponse, model: string) {
  const first = data.data?.[0]
  if (!first) {
    throw new Error('图片模型未返回结果')
  }

  if (first.b64_json) {
    return {
      imageDataUrl: `data:image/png;base64,${first.b64_json}`,
      revisedPrompt: first.revised_prompt,
      model,
    }
  }

  if (first.url) {
    return {
      imageDataUrl: first.url,
      revisedPrompt: first.revised_prompt,
      model,
    }
  }

  throw new Error('图片模型返回格式不受支持')
}

async function generateImage(config: ImageModelConfig, prompt: string) {
  const response = await fetch(`${config.baseUrl}/images/generations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.modelId,
      prompt,
      size: config.imageSize,
      n: 1,
      response_format: 'b64_json',
    }),
  })

  if (!response.ok) {
    const error = await readProviderError(response)
    throw new Error(`图片生成失败：${error}`)
  }

  return normalizeImageResult(await response.json() as ImageResponse, config.modelId)
}

async function editImage(config: ImageModelConfig, prompt: string, referenceImages: string[]) {
  const formData = new FormData()
  formData.append('model', config.modelId)
  formData.append('prompt', prompt)
  formData.append('size', config.imageSize)
  formData.append('n', '1')
  formData.append('response_format', 'b64_json')

  referenceImages.slice(0, 1).forEach((dataUrl, index) => {
    const blob = dataUrlToBlob(dataUrl)
    formData.append('image', blob, `reference-${index + 1}.png`)
  })

  const response = await fetch(`${config.baseUrl}/images/edits`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: formData,
  })

  if (!response.ok) {
    const error = await readProviderError(response)
    throw new Error(`图片编辑失败：${error}`)
  }

  return normalizeImageResult(await response.json() as ImageResponse, config.modelId)
}

export const onRequestPost: PagesFunction<Env> = async (context: PagesContext) => {
  const { request, env } = context

  try {
    const { valid } = validateAccessPassword(request, env)
    if (!valid) {
      return new Response(JSON.stringify({ error: '请输入正确的访问密码后继续生成图片' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const body = await request.json() as Image2Request
    const imageConfig = resolveImageModelConfig(body.imageConfig)
    const prompt = body.prompt?.trim()
    if (!prompt) {
      return new Response(JSON.stringify({ error: '请输入图片生成提示词' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const referenceImages = body.referenceImages?.filter(Boolean) || []
    const result = referenceImages.length > 0
      ? await editImage(imageConfig, prompt, referenceImages)
      : await generateImage(imageConfig, prompt)

    return new Response(JSON.stringify({
      ...result,
      prompt,
      createdAt: new Date().toISOString(),
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Image2 error:', error)
    return new Response(JSON.stringify({
      error: error instanceof Error ? error.message : '图片生成失败',
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
}
