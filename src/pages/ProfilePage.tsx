import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { AppSidebar, AppHeader } from '@/components/layout'
import { Button, Input } from '@/components/ui'
import { aiService } from '@/services/aiService'
import { modelSettingsService } from '@/services/modelSettingsService'
import { quotaService } from '@/services/quotaService'
import {
  DEFAULT_IMAGE_MODEL_CONFIG,
  DEFAULT_TEXT_MODEL_CONFIG,
  getImageProvider,
  getTextProvider,
  IMAGE_MODEL_PROVIDERS,
  TEXT_MODEL_PROVIDERS,
} from '@/constants/providerCatalog'
import { useToast } from '@/hooks/useToast'
import type { ImageModelConfig, ModelConfig, ModelSettings } from '@/types'
import { Eye, EyeOff, RefreshCw, Save, Settings, Trash2, Wand2 } from 'lucide-react'

export function ProfilePage() {
  const [settings, setSettings] = useState<ModelSettings>({
    text: DEFAULT_TEXT_MODEL_CONFIG,
    image: DEFAULT_IMAGE_MODEL_CONFIG,
  })
  const [showTextKey, setShowTextKey] = useState(false)
  const [showImageKey, setShowImageKey] = useState(false)
  const [accessPassword, setAccessPassword] = useState('')
  const [showAccessPassword, setShowAccessPassword] = useState(false)
  const [remoteModels, setRemoteModels] = useState<string[]>([])
  const [isTesting, setIsTesting] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const { success, error: showError } = useToast()

  const textProvider = useMemo(() => getTextProvider(settings.text.providerId), [settings.text.providerId])
  const imageProvider = useMemo(() => getImageProvider(settings.image.providerId), [settings.image.providerId])
  const textModels = useMemo(
    () => Array.from(new Set([...textProvider.models, ...remoteModels, settings.text.modelId].filter(Boolean))),
    [textProvider.models, remoteModels, settings.text.modelId]
  )
  const imageModels = useMemo(
    () => Array.from(new Set([...imageProvider.models, settings.image.modelId].filter(Boolean))),
    [imageProvider.models, settings.image.modelId]
  )

  useEffect(() => {
    setSettings(modelSettingsService.getSettings())
    setAccessPassword(quotaService.getAccessPassword())
  }, [])

  const updateTextConfig = (patch: Partial<ModelConfig>) => {
    setSettings((current) => ({
      ...current,
      text: { ...current.text, ...patch },
    }))
  }

  const updateImageConfig = (patch: Partial<ImageModelConfig>) => {
    setSettings((current) => ({
      ...current,
      image: { ...current.image, ...patch },
    }))
  }

  const handleTextProviderChange = (providerId: string) => {
    const provider = getTextProvider(providerId)
    setRemoteModels([])
    updateTextConfig({
      providerId: provider.id,
      protocol: provider.protocol,
      baseUrl: provider.baseUrl,
      modelId: provider.models[0] || '',
    })
  }

  const handleImageProviderChange = (providerId: string) => {
    const provider = getImageProvider(providerId)
    updateImageConfig({
      providerId: provider.id,
      baseUrl: provider.baseUrl,
      modelId: provider.models[0] || '',
      imageSize: provider.sizes[0] || '1024x1024',
    })
  }

  const handleSave = () => {
    if (!settings.text.apiKey.trim() || !settings.text.baseUrl.trim() || !settings.text.modelId.trim()) {
      showError('请填写文本模型的 API Key、接口地址和模型')
      return
    }

    modelSettingsService.saveSettings(settings)
    success('模型设置已保存')
  }

  const handleClear = () => {
    modelSettingsService.clearSettings()
    setRemoteModels([])
    setSettings(modelSettingsService.getSettings())
    success('模型设置已清除')
  }

  const handleSaveAccessPassword = () => {
    quotaService.setAccessPassword(accessPassword.trim())
    success(accessPassword.trim() ? '站点访问密码已保存' : '站点访问密码已清空')
  }

  const handleTest = async () => {
    setIsTesting(true)
    try {
      await aiService.testTextModel(settings.text)
      success('文本模型连接成功')
    } catch (err) {
      showError(err instanceof Error ? err.message : '连接测试失败')
    } finally {
      setIsTesting(false)
    }
  }

  const handleRefreshModels = async () => {
    setIsRefreshing(true)
    try {
      const models = await aiService.refreshModels(settings.text)
      if (models.length === 0) {
        showError('该厂商暂不支持自动刷新模型，请手动输入模型 ID')
      } else {
        setRemoteModels(models)
        success(`已刷新 ${models.length} 个模型`)
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : '刷新模型列表失败，请手动输入模型 ID')
    } finally {
      setIsRefreshing(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <main className="flex flex-1 flex-col">
        <AppHeader />
        <div className="flex flex-1 items-start justify-center px-8 pt-12">
          <div className="w-full max-w-4xl rounded-xl border border-border bg-surface shadow-sm">
            <div className="flex min-h-[560px]">
              <div className="w-48 border-r border-border p-4">
                <nav className="space-y-1">
                  <button className="flex w-full items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm text-surface">
                    <Settings className="h-4 w-4" />
                    <span>模型设置</span>
                  </button>
                </nav>
              </div>

              <div className="flex-1 space-y-6 p-6">
                <div>
                  <h2 className="text-lg font-medium text-primary">模型设置</h2>
                  <p className="mt-1 text-sm text-muted">
                    API Key 只保存在当前浏览器本地，用于调用你自己部署的后端代理。
                  </p>
                </div>

                <ModelCard title="文本模型" description="Mermaid、Excalidraw、Draw.io 都使用这里的聊天模型。">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field label="厂商">
                      <Select value={settings.text.providerId} onChange={handleTextProviderChange}>
                        {TEXT_MODEL_PROVIDERS.map((provider) => (
                          <option key={provider.id} value={provider.id}>{provider.name}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="协议">
                      <Input value={settings.text.protocol === 'anthropic' ? 'Anthropic Messages' : 'OpenAI 兼容'} readOnly />
                    </Field>
                    <Field label="接口地址">
                      <Input
                        value={settings.text.baseUrl}
                        onChange={(event) => updateTextConfig({ baseUrl: event.target.value })}
                        placeholder="https://api.example.com/v1"
                      />
                    </Field>
                    <Field label="模型">
                      <div className="flex gap-2">
                        <Select value={settings.text.modelId} onChange={(value) => updateTextConfig({ modelId: value })}>
                          {textModels.map((model) => (
                            <option key={model} value={model}>{model}</option>
                          ))}
                        </Select>
                        <Button variant="outline" size="icon" onClick={handleRefreshModels} disabled={isRefreshing}>
                          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                        </Button>
                      </div>
                    </Field>
                    <Field label="手动模型 ID">
                      <Input
                        value={settings.text.modelId}
                        onChange={(event) => updateTextConfig({ modelId: event.target.value })}
                        placeholder="例如 deepseek-chat"
                      />
                    </Field>
                    <Field label="API Key">
                      <SecretInput
                        value={settings.text.apiKey}
                        visible={showTextKey}
                        onToggle={() => setShowTextKey((value) => !value)}
                        onChange={(value) => updateTextConfig({ apiKey: value })}
                      />
                    </Field>
                  </div>
                  {textProvider.note && <p className="text-xs text-muted">{textProvider.note}</p>}
                </ModelCard>

                <ModelCard title="图片模型" description="Image2 使用这里的图片生成接口；不需要生图时可以留空。">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field label="厂商">
                      <Select value={settings.image.providerId} onChange={handleImageProviderChange}>
                        {IMAGE_MODEL_PROVIDERS.map((provider) => (
                          <option key={provider.id} value={provider.id}>{provider.name}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="图片尺寸">
                      <Select value={settings.image.imageSize} onChange={(value) => updateImageConfig({ imageSize: value })}>
                        {imageProvider.sizes.map((size) => (
                          <option key={size} value={size}>{size}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="接口地址">
                      <Input
                        value={settings.image.baseUrl}
                        onChange={(event) => updateImageConfig({ baseUrl: event.target.value })}
                        placeholder="https://api.openai.com/v1"
                      />
                    </Field>
                    <Field label="模型">
                      <Select value={settings.image.modelId} onChange={(value) => updateImageConfig({ modelId: value })}>
                        {imageModels.map((model) => (
                          <option key={model} value={model}>{model}</option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="手动模型 ID">
                      <Input
                        value={settings.image.modelId}
                        onChange={(event) => updateImageConfig({ modelId: event.target.value })}
                        placeholder="例如 gpt-image-1"
                      />
                    </Field>
                    <Field label="API Key">
                      <SecretInput
                        value={settings.image.apiKey}
                        visible={showImageKey}
                        onToggle={() => setShowImageKey((value) => !value)}
                        onChange={(value) => updateImageConfig({ apiKey: value })}
                      />
                    </Field>
                  </div>
                </ModelCard>

                <ModelCard title="站点访问密码（可选）" description="只有部署者在 Cloudflare 配置 ACCESS_PASSWORD 时才需要填写。">
                  <div className="grid gap-4 md:grid-cols-[1fr_auto]">
                    <Field label="访问密码">
                      <SecretInput
                        value={accessPassword}
                        visible={showAccessPassword}
                        onToggle={() => setShowAccessPassword((value) => !value)}
                        onChange={setAccessPassword}
                      />
                    </Field>
                    <div className="flex items-end">
                      <Button variant="outline" onClick={handleSaveAccessPassword}>保存密码</Button>
                    </div>
                  </div>
                </ModelCard>

                <div className="flex flex-wrap gap-2">
                  <Button onClick={handleSave}>
                    <Save className="mr-2 h-4 w-4" />
                    保存设置
                  </Button>
                  <Button variant="outline" onClick={handleTest} disabled={isTesting}>
                    <Wand2 className="mr-2 h-4 w-4" />
                    {isTesting ? '测试中...' : '测试文本模型'}
                  </Button>
                  <Button variant="ghost" onClick={handleClear}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    清除设置
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

function ModelCard({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-lg border border-border bg-background p-4">
      <div>
        <h3 className="text-sm font-medium text-primary">{title}</h3>
        <p className="mt-1 text-xs text-muted">{description}</p>
      </div>
      {children}
    </section>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="space-y-1.5">
      <span className="text-xs font-medium text-primary">{label}</span>
      {children}
    </label>
  )
}

function Select({ value, onChange, children }: { value: string; onChange: (value: string) => void; children: ReactNode }) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-primary outline-none focus:border-primary"
    >
      {children}
    </select>
  )
}

function SecretInput({
  value,
  visible,
  onToggle,
  onChange,
}: {
  value: string
  visible: boolean
  onToggle: () => void
  onChange: (value: string) => void
}) {
  return (
    <div className="relative">
      <Input
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="输入你的 API Key"
        className="pr-10"
      />
      <button
        type="button"
        onClick={onToggle}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-primary"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  )
}
