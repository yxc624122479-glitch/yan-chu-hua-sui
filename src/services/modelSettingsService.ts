import {
  DEFAULT_IMAGE_MODEL_CONFIG,
  DEFAULT_TEXT_MODEL_CONFIG,
  getImageProvider,
  getTextProvider,
} from '@/constants/providerCatalog'
import type { ImageModelConfig, ModelConfig, ModelSettings } from '@/types'

const SETTINGS_STORAGE_KEY = 'yan-chu-hua-sui-model-settings'

function sanitizeTextConfig(config: Partial<ModelConfig> | undefined): ModelConfig {
  const provider = getTextProvider(config?.providerId || DEFAULT_TEXT_MODEL_CONFIG.providerId)
  return {
    providerId: provider.id,
    protocol: config?.protocol || provider.protocol,
    baseUrl: (config?.baseUrl || provider.baseUrl || '').trim(),
    modelId: (config?.modelId || provider.models[0] || '').trim(),
    apiKey: (config?.apiKey || '').trim(),
  }
}

function sanitizeImageConfig(config: Partial<ImageModelConfig> | undefined): ImageModelConfig {
  const provider = getImageProvider(config?.providerId || DEFAULT_IMAGE_MODEL_CONFIG.providerId)
  return {
    providerId: provider.id,
    baseUrl: (config?.baseUrl || provider.baseUrl || '').trim(),
    modelId: (config?.modelId || provider.models[0] || '').trim(),
    apiKey: (config?.apiKey || '').trim(),
    imageSize: (config?.imageSize || provider.sizes[0] || DEFAULT_IMAGE_MODEL_CONFIG.imageSize).trim(),
  }
}

export const modelSettingsService = {
  getSettings(): ModelSettings {
    const fallback: ModelSettings = {
      text: sanitizeTextConfig(DEFAULT_TEXT_MODEL_CONFIG),
      image: sanitizeImageConfig(DEFAULT_IMAGE_MODEL_CONFIG),
    }

    const stored = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!stored) return fallback

    try {
      const parsed = JSON.parse(stored) as Partial<ModelSettings>
      return {
        text: sanitizeTextConfig(parsed.text),
        image: sanitizeImageConfig(parsed.image),
      }
    } catch {
      return fallback
    }
  },

  getTextConfig(): ModelConfig {
    return this.getSettings().text
  },

  getImageConfig(): ImageModelConfig {
    return this.getSettings().image
  },

  saveSettings(settings: ModelSettings): void {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({
      text: sanitizeTextConfig(settings.text),
      image: sanitizeImageConfig(settings.image),
    }))
  },

  clearSettings(): void {
    localStorage.removeItem(SETTINGS_STORAGE_KEY)
  },

  hasTextApiKey(): boolean {
    const config = this.getTextConfig()
    return !!config.apiKey && !!config.baseUrl && !!config.modelId
  },

  hasImageApiKey(): boolean {
    const config = this.getImageConfig()
    return !!config.apiKey && !!config.baseUrl && !!config.modelId
  },
}
