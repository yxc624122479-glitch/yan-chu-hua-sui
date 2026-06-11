import type { ImageModelConfig, ModelConfig, ModelProtocol } from '@/types'

export interface ProviderOption {
  id: string
  name: string
  protocol: ModelProtocol
  baseUrl: string
  models: string[]
  supportsImages?: boolean
  note?: string
}

export interface ImageProviderOption {
  id: string
  name: string
  baseUrl: string
  models: string[]
  sizes: string[]
  note?: string
}

export const TEXT_MODEL_PROVIDERS: ProviderOption[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    protocol: 'openai-compatible',
    baseUrl: 'https://api.openai.com/v1',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini', 'gpt-4.1'],
    supportsImages: true,
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    protocol: 'openai-compatible',
    baseUrl: 'https://api.deepseek.com',
    models: ['deepseek-chat', 'deepseek-reasoner'],
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    protocol: 'openai-compatible',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    models: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash'],
    supportsImages: true,
  },
  {
    id: 'qwen-cn',
    name: '阿里百炼 / Qwen（国内）',
    protocol: 'openai-compatible',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    models: ['qwen-plus', 'qwen-turbo', 'qwen-max', 'qwen-vl-plus'],
    supportsImages: true,
  },
  {
    id: 'qwen-intl',
    name: '阿里百炼 / Qwen（国际）',
    protocol: 'openai-compatible',
    baseUrl: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1',
    models: ['qwen-plus', 'qwen-turbo', 'qwen-max'],
  },
  {
    id: 'moonshot',
    name: 'Kimi / Moonshot',
    protocol: 'openai-compatible',
    baseUrl: 'https://api.moonshot.ai/v1',
    models: ['kimi-k2-0711-preview', 'moonshot-v1-8k', 'moonshot-v1-32k', 'moonshot-v1-128k'],
  },
  {
    id: 'siliconflow',
    name: 'SiliconFlow',
    protocol: 'openai-compatible',
    baseUrl: 'https://api.siliconflow.cn/v1',
    models: ['Qwen/Qwen2.5-72B-Instruct', 'deepseek-ai/DeepSeek-V3', 'deepseek-ai/DeepSeek-R1'],
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    protocol: 'openai-compatible',
    baseUrl: 'https://openrouter.ai/api/v1',
    models: ['openai/gpt-4o-mini', 'anthropic/claude-3.5-sonnet', 'google/gemini-2.5-flash'],
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    protocol: 'anthropic',
    baseUrl: 'https://api.anthropic.com/v1',
    models: ['claude-3-5-sonnet-latest', 'claude-3-5-haiku-latest', 'claude-3-opus-latest'],
  },
  {
    id: 'custom',
    name: '自定义 OpenAI 兼容接口',
    protocol: 'openai-compatible',
    baseUrl: '',
    models: [],
    note: '用于兼容 One API、LiteLLM、New API、自建网关等服务。',
  },
]

export const IMAGE_MODEL_PROVIDERS: ImageProviderOption[] = [
  {
    id: 'openai',
    name: 'OpenAI Images',
    baseUrl: 'https://api.openai.com/v1',
    models: ['gpt-image-1', 'dall-e-3'],
    sizes: ['1024x1024', '1024x1536', '1536x1024'],
  },
  {
    id: 'gemini-openai',
    name: 'Gemini OpenAI 兼容图片',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    models: ['gemini-2.5-flash-image-preview'],
    sizes: ['1024x1024'],
  },
  {
    id: 'qwen-cn',
    name: '阿里百炼 / Qwen 图片（国内）',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    models: ['qwen-image', 'wanx2.1-t2i-turbo'],
    sizes: ['1024x1024'],
  },
  {
    id: 'custom',
    name: '自定义 OpenAI Images 兼容接口',
    baseUrl: '',
    models: [],
    sizes: ['1024x1024'],
  },
]

export const DEFAULT_TEXT_MODEL_CONFIG: ModelConfig = {
  providerId: 'deepseek',
  protocol: 'openai-compatible',
  baseUrl: 'https://api.deepseek.com',
  modelId: 'deepseek-chat',
  apiKey: '',
}

export const DEFAULT_IMAGE_MODEL_CONFIG: ImageModelConfig = {
  providerId: 'openai',
  baseUrl: 'https://api.openai.com/v1',
  modelId: 'gpt-image-1',
  apiKey: '',
  imageSize: '1024x1024',
}

export function getTextProvider(providerId: string): ProviderOption {
  return TEXT_MODEL_PROVIDERS.find((provider) => provider.id === providerId) || TEXT_MODEL_PROVIDERS[0]
}

export function getImageProvider(providerId: string): ImageProviderOption {
  return IMAGE_MODEL_PROVIDERS.find((provider) => provider.id === providerId) || IMAGE_MODEL_PROVIDERS[0]
}
