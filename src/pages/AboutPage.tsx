import { AppSidebar, AppHeader } from '@/components/layout'
import { Github, KeyRound, ShieldCheck } from 'lucide-react'

export function AboutPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <main className="flex flex-1 flex-col">
        <AppHeader />
        <div className="flex flex-1 items-start justify-center px-8 pt-12">
          <div className="w-full max-w-3xl space-y-8">
            {/* 开源信息 */}
            <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-medium text-primary">
                <Github className="h-5 w-5" />
                开源项目
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                本项目的代码建议开源至{' '}
                <a
                  href="https://github.com/yxc624122479-glitch/yan-chu-hua-sui"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline hover:text-primary/80"
                >
                  yxc624122479-glitch/yan-chu-hua-sui
                </a>
                。
              </p>
            </section>

            <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-medium text-primary">
                <KeyRound className="h-5 w-5" />
                自带 API Key
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                言出画随不内置任何商业模型密钥。用户在「模型设置」中选择厂商、填写模型和自己的 API Key 后即可使用。
                Key 默认只保存在当前浏览器本地，并通过你自己部署的 Pages Functions 代理请求模型接口。
              </p>
            </section>

            <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-medium text-primary">
                <ShieldCheck className="h-5 w-5" />
                安全说明
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                开源版适合个人自部署或团队内部部署。不要把真实 API Key 写入 GitHub、README、环境变量示例或公开截图。
                如果你把站点部署为公网可访问，可以在 Cloudflare 中配置可选的 ACCESS_PASSWORD 增加一道访问保护。
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}
