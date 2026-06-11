# Cloudflare Pages 部署指南

言出画随使用 Cloudflare Pages 承载前端和 Pages Functions API，不需要单独创建 Worker。

## 构建设置

在 Cloudflare Dashboard 进入 **Workers & Pages** → **Pages** → **Connect to Git**，选择本仓库后配置：

| 项目 | 值 |
| --- | --- |
| Framework preset | React (Vite) |
| Build command | `corepack pnpm install && corepack pnpm run build` |
| Build output directory | `dist` |

## 环境变量

开源版默认不需要配置模型 API Key。用户在网页「模型设置」中保存自己的 Key 后使用。

可选环境变量：

| 名称 | 说明 |
| --- | --- |
| `ACCESS_PASSWORD` | 可选访问密码；配置后所有 API 请求都需要携带同一密码 |
| `VITE_DAILY_QUOTA` | 可选本地配额提示；不是安全限制 |

不要把真实 API Key 写入 GitHub、`.env.example`、README 或公开截图。

## 本地预检

```bash
corepack pnpm install
cp .dev.vars.example .dev.vars
corepack pnpm lint
corepack pnpm build
corepack pnpm run dev
```

开发时访问 Wrangler 输出的地址，通常是 `http://localhost:8787`；不要直接访问 Vite 端口，否则 Pages Functions 不会生效。
