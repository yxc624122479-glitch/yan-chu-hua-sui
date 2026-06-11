import { forwardRef, useImperativeHandle, useMemo, useState } from 'react'
import { Download, FileText, Image as ImageIcon, X } from 'lucide-react'
import { Button } from '@/components/ui'
import type { Image2Content } from '@/types'

export interface Image2RendererRef {
  exportAsSvg: () => void
  exportAsPng: () => void
  exportAsSource: () => void
  showSourceCode: () => void
  hideSourceCode: () => void
  toggleSourceCode: () => void
}

interface Image2RendererProps {
  content: string
}

function downloadText(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function downloadUrl(url: string, filename: string) {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
}

export const Image2Renderer = forwardRef<Image2RendererRef, Image2RendererProps>(
  function Image2Renderer({ content }, ref) {
    const [showSource, setShowSource] = useState(false)

    const imageContent = useMemo<Image2Content | null>(() => {
      if (!content.trim()) return null
      try {
        return JSON.parse(content) as Image2Content
      } catch {
        return null
      }
    }, [content])

    useImperativeHandle(ref, () => ({
      exportAsSvg: () => {
        downloadText(content || '{}', `image2-${Date.now()}.json`, 'application/json')
      },
      exportAsPng: () => {
        if (imageContent?.imageDataUrl) {
          downloadUrl(imageContent.imageDataUrl, `image2-${Date.now()}.png`)
        }
      },
      exportAsSource: () => {
        downloadText(content || '{}', `image2-${Date.now()}.json`, 'application/json')
      },
      showSourceCode: () => setShowSource(true),
      hideSourceCode: () => setShowSource(false),
      toggleSourceCode: () => setShowSource((value) => !value),
    }), [content, imageContent])

    if (!imageContent) {
      return (
        <div className="flex h-full flex-col items-center justify-center bg-background text-center text-muted">
          <ImageIcon className="mb-4 h-12 w-12 opacity-50" />
          <p className="text-sm">暂无图片</p>
          <p className="mt-1 text-xs">在左侧描述你要生成的结构图图片</p>
        </div>
      )
    }

    return (
      <div className="relative flex h-full flex-col bg-background">
        <div className="flex flex-1 items-center justify-center overflow-auto p-6">
          <img
            src={imageContent.imageDataUrl}
            alt={imageContent.revisedPrompt || imageContent.prompt}
            className="max-h-full max-w-full rounded-lg border border-border bg-surface object-contain shadow-sm"
          />
        </div>

        <div className="border-t border-border bg-surface p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-primary">生成提示词</p>
              <p className="mt-1 line-clamp-2 text-sm text-muted">{imageContent.prompt}</p>
              {imageContent.revisedPrompt && (
                <p className="mt-1 line-clamp-1 text-xs text-muted">
                  模型优化：{imageContent.revisedPrompt}
                </p>
              )}
            </div>
            <div className="flex shrink-0 gap-2">
              <Button size="sm" variant="outline" onClick={() => setShowSource(true)}>
                <FileText className="mr-2 h-4 w-4" />
                参数
              </Button>
              <Button size="sm" onClick={() => downloadUrl(imageContent.imageDataUrl, `image2-${Date.now()}.png`)}>
                <Download className="mr-2 h-4 w-4" />
                下载 PNG
              </Button>
            </div>
          </div>
        </div>

        {showSource && (
          <div className="absolute inset-y-0 right-0 z-20 flex w-[420px] flex-col border-l border-border bg-surface shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h3 className="text-sm font-medium text-primary">生成参数</h3>
              <Button variant="ghost" size="icon" onClick={() => setShowSource(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <pre className="flex-1 overflow-auto p-4 text-xs leading-relaxed text-primary">
              {JSON.stringify(imageContent, null, 2)}
            </pre>
          </div>
        )}
      </div>
    )
  }
)
