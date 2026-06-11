import type { ImageModelConfig, ModelConfig } from './types'

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^0\./,
  /^169\.254\./,
  /^\[?::1\]?$/i,
  /\.local$/i,
]

function normalizeBaseUrl(baseUrl: string): string {
  let url: URL
  try {
    url = new URL(baseUrl)
  } catch {
    throw new Error('模型接口地址无效')
  }

  if (url.protocol !== 'https:') {
    throw new Error('模型接口地址必须使用 https://')
  }

  const hostname = url.hostname
  if (PRIVATE_HOST_PATTERNS.some((pattern) => pattern.test(hostname))) {
    throw new Error('模型接口地址不能指向本机或内网地址')
  }

  return url.toString().replace(/\/$/, '')
}

export function resolveTextModelConfig(config?: ModelConfig): ModelConfig {
  if (!config) {
    throw new Error('请先在模型设置中添加 API Key 和模型')
  }

  const apiKey = config.apiKey?.trim()
  const modelId = config.modelId?.trim()
  const baseUrl = config.baseUrl?.trim()

  if (!apiKey || !modelId || !baseUrl) {
    throw new Error('请先在模型设置中添加 API Key 和模型')
  }

  return {
    providerId: config.providerId || 'custom',
    protocol: config.protocol === 'anthropic' ? 'anthropic' : 'openai-compatible',
    baseUrl: normalizeBaseUrl(baseUrl),
    modelId,
    apiKey,
  }
}

export function resolveImageModelConfig(config?: ImageModelConfig): ImageModelConfig {
  if (!config) {
    throw new Error('请先在模型设置中添加图片模型 API Key 和模型')
  }

  const apiKey = config.apiKey?.trim()
  const modelId = config.modelId?.trim()
  const baseUrl = config.baseUrl?.trim()

  if (!apiKey || !modelId || !baseUrl) {
    throw new Error('请先在模型设置中添加图片模型 API Key 和模型')
  }

  return {
    providerId: config.providerId || 'custom',
    baseUrl: normalizeBaseUrl(baseUrl),
    modelId,
    apiKey,
    imageSize: config.imageSize?.trim() || '1024x1024',
  }
}

export async function readProviderError(response: Response): Promise<string> {
  const text = await response.text()
  return text.replace(/sk-[A-Za-z0-9_-]+/g, 'sk-***').slice(0, 2000)
}
