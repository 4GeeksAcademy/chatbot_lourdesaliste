import type { ChatRequestMessage, ChatUsage } from '@/lib/chat-sample-data'

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'qwen/qwen3.8-27b'

type ErrorCode = 'INVALID_REQUEST' | 'CONFIGURATION_ERROR' | 'RATE_LIMITED' | 'UPSTREAM_ERROR'

function errorResponse(status: number, code: ErrorCode, message: string) {
  return Response.json({ error: { code, message } }, { status })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isChatRequestMessage(value: unknown): value is ChatRequestMessage {
  return (
    isRecord(value) &&
    (value.role === 'user' || value.role === 'assistant') &&
    typeof value.content === 'string' &&
    value.content.trim().length > 0
  )
}

function isChatUsage(value: unknown): value is ChatUsage {
  return (
    isRecord(value) &&
    typeof value.prompt_tokens === 'number' &&
    Number.isFinite(value.prompt_tokens) &&
    typeof value.completion_tokens === 'number' &&
    Number.isFinite(value.completion_tokens) &&
    typeof value.total_tokens === 'number' &&
    Number.isFinite(value.total_tokens)
  )
}

export async function POST(request: Request) {
  let body: unknown

  try {
    body = await request.json()
  } catch {
    return errorResponse(400, 'INVALID_REQUEST', 'La solicitud no contiene un historial válido.')
  }

  if (
    !isRecord(body) ||
    !Array.isArray(body.messages) ||
    body.messages.length === 0 ||
    !body.messages.every(isChatRequestMessage)
  ) {
    return errorResponse(400, 'INVALID_REQUEST', 'La solicitud no contiene un historial válido.')
  }

  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return errorResponse(500, 'CONFIGURATION_ERROR', 'El asistente no está disponible en este momento.')
  }

  let upstream: Response
  try {
    upstream = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: body.messages,
        max_completion_tokens: 512,
      }),
    })
  } catch {
    return errorResponse(502, 'UPSTREAM_ERROR', 'No se pudo conectar con el servicio de IA. Inténtalo de nuevo.')
  }

  if (upstream.status === 429) {
    return errorResponse(429, 'RATE_LIMITED', 'Se alcanzó el límite temporal de uso. Espera un momento y vuelve a intentarlo.')
  }

  if (!upstream.ok) {
    return errorResponse(502, 'UPSTREAM_ERROR', 'El servicio de IA no pudo procesar la solicitud. Inténtalo de nuevo más tarde.')
  }

  let result: unknown
  try {
    result = await upstream.json()
  } catch {
    return errorResponse(502, 'UPSTREAM_ERROR', 'El servicio de IA devolvió una respuesta no válida.')
  }

  if (!isRecord(result)) {
    return errorResponse(502, 'UPSTREAM_ERROR', 'El servicio de IA devolvió una respuesta no válida.')
  }

  const choices = result.choices
  const firstChoice = Array.isArray(choices) ? choices[0] : undefined
  const responseMessage = isRecord(firstChoice) && isRecord(firstChoice.message) ? firstChoice.message : undefined
  const content = responseMessage?.content

  if (
    typeof content !== 'string' ||
    typeof result.model !== 'string' ||
    !isChatUsage(result.usage)
  ) {
    return errorResponse(502, 'UPSTREAM_ERROR', 'El servicio de IA devolvió una respuesta no válida.')
  }

  return Response.json({
    content,
    model: result.model,
    usage: result.usage,
  })
}