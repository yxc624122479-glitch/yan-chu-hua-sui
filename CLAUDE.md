# 项目说明

这是“言出画随”开源版中文 AI 绘图网页，基于 React + Vite + TypeScript + Cloudflare Pages Functions。

## 常用命令

```bash
corepack pnpm install
corepack pnpm lint
corepack pnpm build
corepack pnpm run dev
```

开发时访问 Wrangler 输出的地址，通常是 `http://localhost:8787`，端口占用时会自动切到 `8788`。

## 架构

- 前端：React 19、Vite、Tailwind、Zustand。
- 本地数据：Dexie / IndexedDB，保存项目和历史版本。
- 本地设置：localStorage 保存用户自己的模型配置和 API Key。
- 后端：Cloudflare Pages Functions，只做 BYOK 请求代理。
- AI 接口：
  - `POST /api/chat`：Mermaid、Excalidraw、Draw.io 文本图表生成。
  - `POST /api/image2`：Image2 图片生成或参考图编辑。
  - `POST /api/models`：尝试刷新 OpenAI 兼容厂商模型列表。
  - `POST /api/parse-url`：网页链接解析成 Markdown 上下文。

## 关键约束

- 第一版只做简体中文界面，不做多语言切换。
- 不做账号、支付、积分、邀请、后台管理和云同步。
- API Key 默认只保存在用户浏览器 localStorage，不写入仓库、README 或 Cloudflare 环境变量。
- `ACCESS_PASSWORD` 是可选部署保护；配置后前端需要在模型设置页保存站点访问密码。
- 绘图引擎类型定义在 `src/types/index.ts`：`mermaid | excalidraw | drawio | image2`。
