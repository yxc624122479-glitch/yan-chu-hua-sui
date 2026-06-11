import type { Env, ChatRequest } from './_shared/types'
import { corsHeaders } from './_shared/cors'
import { validateAccessPassword } from './_shared/auth'
import { callOpenAI, callAnthropic } from './_shared/ai-providers'
import { streamOpenAI } from './_shared/stream-openai'
import { streamAnthropic } from './_shared/stream-anthropic'
import { resolveTextModelConfig } from './_shared/model-config'

interface PagesContext {
  request: Request
  env: Env
}

export const onRequestOptions: PagesFunction<Env> = async () => {
  return new Response(null, { headers: corsHeaders })
}

export const onRequestPost: PagesFunction<Env> = async (context: PagesContext) => {
  const { request, env } = context

  try {
    const { valid, exempt } = validateAccessPassword(request, env)
    if (!valid) {
      return new Response(JSON.stringify({ error: '请输入正确的访问密码后继续生成' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const body: ChatRequest = await request.json()
    const { messages, stream = false, modelConfig } = body

    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: '请求参数无效：缺少 messages' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const resolvedModelConfig = resolveTextModelConfig(modelConfig)
    const quotaHeaders = { ...corsHeaders, 'X-Quota-Exempt': exempt ? 'true' : 'false' }

    if (stream) {
      switch (resolvedModelConfig.protocol) {
        case 'anthropic':
          return streamAnthropic(messages, resolvedModelConfig, exempt)
        case 'openai-compatible':
        default:
          return streamOpenAI(messages, resolvedModelConfig, exempt)
      }
    } else {
      let response: string

      switch (resolvedModelConfig.protocol) {
        case 'anthropic':
          response = await callAnthropic(messages, resolvedModelConfig)
          break
        case 'openai-compatible':
        default:
          response = await callOpenAI(messages, resolvedModelConfig)
          break
      }

      return new Response(JSON.stringify({ content: response }), {
        headers: { ...quotaHeaders, 'Content-Type': 'application/json' },
      })
    }
  } catch (error) {
    console.error('Chat error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
}
