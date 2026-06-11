# 言出画随

言出画随是一个开源中文 AI 绘图网页。你可以用自然语言生成 Mermaid、Excalidraw、Draw.io 图表，也可以用 Image2 生成结构图图片。

## 功能

- 中文工作台：输入提示词，选择绘图引擎，一键创建项目。
- 四种引擎：Mermaid、Excalidraw、Draw.io、Image2。
- 自带 API Key：用户在浏览器本地保存自己的模型密钥。
- 多厂商支持：OpenAI、DeepSeek、Gemini、阿里百炼/Qwen、Kimi、SiliconFlow、OpenRouter、Anthropic，以及自定义 OpenAI 兼容接口。
- 多模态输入：支持上传图片、上传 `.docx` / `.txt` / `.md` 文档、添加网页链接。
- 本地项目库：项目和历史版本保存在浏览器 IndexedDB。

## 安全说明

- 仓库不内置任何 API Key。
- API Key 默认只保存在当前浏览器 localStorage。
- 后端 Pages Functions 只做请求转发，不保存、不打印 API Key。
- 如果公网部署，建议在 Cloudflare Pages 环境变量中配置 `ACCESS_PASSWORD`。

## 本地开发

```bash
corepack pnpm install
cp .dev.vars.example .dev.vars
corepack pnpm run dev
```

开发环境访问 Wrangler 输出的地址，通常是 `http://localhost:8787`。

## 部署

Cloudflare Pages 配置：

| 项目 | 值 |
| --- | --- |
| Framework preset | React (Vite) |
| Build command | `corepack pnpm install && corepack pnpm run build` |
| Build output directory | `dist` |

部署完成后，打开网页进入「模型设置」，选择厂商并保存自己的 API Key 后即可生成图表。

详细步骤见 [deploy.md](./deploy.md)。
