import type { Env } from './types'

/**
 * 验证访问密码
 * @returns { valid: boolean, exempt: boolean }
 * - valid: 请求是否有效（未配置密码时放行；配置后必须请求密码正确）
 * - exempt: 配置访问密码且校验通过时可由前端视作私有部署
 */
export function validateAccessPassword(request: Request, env: Env): { valid: boolean; exempt: boolean } {
  const password = request.headers.get('X-Access-Password')
  const configuredPassword = env.ACCESS_PASSWORD

  if (!configuredPassword) {
    return { valid: true, exempt: false }
  }

  if (password && password === configuredPassword) {
    return { valid: true, exempt: true }
  }

  return { valid: false, exempt: false }
}
