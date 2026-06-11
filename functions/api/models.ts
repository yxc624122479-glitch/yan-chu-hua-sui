import { corsHeaders } from './_shared/cors'
import { validateAccessPassword } from './_shared/auth'
import { readProviderError, resolveTextModelConfig } from './_shared/model-config'
import type { Env, ModelConfig } from './_shared/types'

interface PagesContext {
  request: Request
  env: Env
}

interface ModelsRequest {
  modelConfig?: ModelConfig
}

export const onRequestOptions: PagesFunction<Env> = async () => {
  return new Response(null, { headers: corsHeaders })
}

export const onRequestPost: PagesFunction<Env> = async (context: PagesContext) => {
  const { request, env } = context

  try {
    const { valid } = validateAccessPassword(request, env)
    if (!valid) {
      return new Response(JSON.stringify({ error: '请输入正确的访问密码后继续刷新模型列表' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const body = await request.json() as ModelsRequest
    const modelConfig = resolveTextModelConfig(body.modelConfig)

    if (modelConfig.protocol === 'anthropic') {
      return new Response(JSON.stringify({ models: [] }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const response = await fetch(`${modelConfig.baseUrl}/models`, {
      headers: {
        'Authorization': `Bearer ${modelConfig.apiKey}`,
      },
    })

    if (!response.ok) {
      const error = await readProviderError(response)
      throw new Error(`刷新模型列表失败：${error}`)
    }

    const data = await response.json() as { data?: Array<{ id?: string }> }
    const models = data.data?.map((item) => item.id).filter(Boolean) || []

    return new Response(JSON.stringify({ models }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({
      error: error instanceof Error ? error.message : '刷新模型列表失败',
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
}
