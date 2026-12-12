export type ChatRole = 'user' | 'assistant'

export type ChatMessage = {
  id: string
  role: ChatRole
  content: string
  time: string
  tokens?: number
}

export type ChatRequestMessage = Pick<ChatMessage, 'role' | 'content'>

export type ChatUsage = {
  prompt_tokens: number
  completion_tokens: number
  total_tokens: number
}

export type ChatCompletionResponse = {
  content: string
  model: string
  usage: ChatUsage
}

export type TokenAccumulators = {
  promptTokens: number
  completionTokens: number
  totalTokens: number
}

export type Conversation = {
  id: string
  title: string
  preview: string
  group: 'Hoy' | 'Ayer' | 'Últimos 7 días'
  active?: boolean
}

export type TokenStats = TokenAccumulators & {
  limit: number
}

export const conversations: Conversation[] = [
  {
    id: 'c1',
    title: 'Plan de lanzamiento de producto',
    preview: '¿Cómo organizo las fases del lanzamiento?',
    group: 'Hoy',
    active: true,
  },
  { id: 'c2', title: 'Revisión de código TypeScript', preview: 'Tipos genéricos en funciones', group: 'Hoy' },
  { id: 'c3', title: 'Ideas para newsletter', preview: 'Temas para el próximo mes', group: 'Ayer' },
  { id: 'c4', title: 'Traducción de documentación', preview: 'Inglés → español técnico', group: 'Ayer' },
  { id: 'c5', title: 'Consulta SQL optimizada', preview: 'Índices compuestos en Postgres', group: 'Últimos 7 días' },
  { id: 'c6', title: 'Resumen de reunión', preview: 'Puntos clave y próximos pasos', group: 'Últimos 7 días' },
  { id: 'c7', title: 'Receta para cena rápida', preview: 'Algo con garbanzos', group: 'Últimos 7 días' },
]

export const messages: ChatMessage[] = [
  {
    id: 'm1',
    role: 'user',
    content: 'Necesito organizar el lanzamiento de una app móvil en 6 semanas. ¿Cómo estructurarías las fases?',
    time: '10:42',
    tokens: 28,
  },
  {
    id: 'm2',
    role: 'assistant',
    content:
      'Te propongo dividirlo en tres fases de dos semanas:\n\n1. Preparación — define el público objetivo, el mensaje principal y prepara los materiales para las tiendas de aplicaciones.\n2. Pre-lanzamiento — abre una beta cerrada, recoge feedback y construye una lista de espera.\n3. Lanzamiento — publica, activa la campaña en redes y mide retención durante los primeros 7 días.\n\n¿Quieres que detalle las tareas de cada fase?',
    time: '10:42',
    tokens: 142,
  },
  {
    id: 'm3',
    role: 'user',
    content: 'Sí, detalla la fase de pre-lanzamiento con tareas semanales.',
    time: '10:44',
    tokens: 16,
  },
]

export const tokenStats: TokenStats = {
  promptTokens: 1248,
  completionTokens: 2316,
  totalTokens: 3564,
  limit: 8000,
}

export const emptyTokenStats: TokenStats = {
  promptTokens: 0,
  completionTokens: 0,
  totalTokens: 0,
  limit: 8000,
}

export type LastExchange = ChatUsage

export const lastExchange: LastExchange = {
  prompt_tokens: 16,
  completion_tokens: 142,
  total_tokens: 158,
}

export type Suggestion = {
  kind: 'write' | 'code' | 'plan' | 'ideas'
  title: string
  prompt: string
}

export const suggestions: Suggestion[] = [
  { kind: 'write', title: 'Redactar un correo', prompt: 'Escribe un email cordial para pedir una reunión de seguimiento.' },
  { kind: 'code', title: 'Explicar código', prompt: '¿Qué diferencia hay entre useMemo y useCallback en React?' },
  { kind: 'plan', title: 'Organizar un proyecto', prompt: 'Crea un plan de 4 semanas para lanzar una landing page.' },
  { kind: 'ideas', title: 'Generar ideas', prompt: 'Dame 5 nombres para una cafetería de especialidad.' },
]
