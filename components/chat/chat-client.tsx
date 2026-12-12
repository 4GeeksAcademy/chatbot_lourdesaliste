'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { ChatShell } from '@/components/chat/chat-shell'
import { EmptyConversation } from '@/components/chat/empty-conversation'
import { MessageBubble } from '@/components/chat/message-bubble'
import { ThinkingIndicator } from '@/components/chat/thinking-indicator'
import { conversations, emptyTokenStats, suggestions } from '@/lib/chat-sample-data'
import type {
  ChatCompletionResponse,
  ChatMessage,
  ChatRequestMessage,
  LastExchange,
  TokenAccumulators,
} from '@/lib/chat-sample-data'

const MODEL = 'qwen/qwen3.8-27b'
const STORAGE_KEY = 'groq-chat-conversation-v1'
const RATE_LIMIT_MESSAGE = 'Se alcanzó el límite temporal de uso. Espera un momento y vuelve a intentarlo.'
const REQUEST_ERROR_MESSAGE = 'No se pudo completar la solicitud. Comprueba tu conexión e inténtalo de nuevo.'

type ChatClientProps = {
  mode: 'active' | 'new'
}

type ChatClientState = {
  messages: ChatMessage[]
  draft: string
  isLoading: boolean
  error: { message: string; canRetry: boolean } | null
  metrics: TokenAccumulators
  model: string
  lastExchange: LastExchange | null
  retryMessages: ChatRequestMessage[] | null
  retryUserMessageId: string | null
}

type StoredConversation = {
  version: 1
  messages: ChatMessage[]
  metrics: TokenAccumulators
  model: string
  lastExchange: LastExchange | null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isCompletionResponse(value: unknown): value is ChatCompletionResponse {
  if (!isRecord(value) || !isRecord(value.usage)) return false

  return (
    typeof value.content === 'string' &&
    typeof value.model === 'string' &&
    typeof value.usage.prompt_tokens === 'number' &&
    typeof value.usage.completion_tokens === 'number' &&
    typeof value.usage.total_tokens === 'number'
  )
}

function isRateLimited(value: unknown) {
  return isRecord(value) && isRecord(value.error) && value.error.code === 'RATE_LIMITED'
}

function isChatMessage(value: unknown): value is ChatMessage {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    (value.role === 'user' || value.role === 'assistant') &&
    typeof value.content === 'string' &&
    typeof value.time === 'string' &&
    (value.tokens === undefined || (typeof value.tokens === 'number' && Number.isFinite(value.tokens)))
  )
}

function isTokenAccumulators(value: unknown): value is TokenAccumulators {
  return (
    isRecord(value) &&
    typeof value.promptTokens === 'number' &&
    Number.isFinite(value.promptTokens) &&
    typeof value.completionTokens === 'number' &&
    Number.isFinite(value.completionTokens) &&
    typeof value.totalTokens === 'number' &&
    Number.isFinite(value.totalTokens)
  )
}

function isLastExchange(value: unknown): value is LastExchange | null {
  return (
    value === null ||
    (isRecord(value) &&
      typeof value.prompt_tokens === 'number' &&
      Number.isFinite(value.prompt_tokens) &&
      typeof value.completion_tokens === 'number' &&
      Number.isFinite(value.completion_tokens) &&
      typeof value.total_tokens === 'number' &&
      Number.isFinite(value.total_tokens))
  )
}

function readStoredConversation(serialized: string | null): StoredConversation | null {
  if (!serialized) return null

  try {
    const value: unknown = JSON.parse(serialized)
    if (
      !isRecord(value) ||
      value.version !== 1 ||
      !Array.isArray(value.messages) ||
      !value.messages.every(isChatMessage) ||
      !isTokenAccumulators(value.metrics) ||
      typeof value.model !== 'string' ||
      !isLastExchange(value.lastExchange)
    ) {
      return null
    }

    return {
      version: 1,
      messages: value.messages,
      metrics: value.metrics,
      model: value.model,
      lastExchange: value.lastExchange,
    }
  } catch {
    return null
  }
}

function createInitialState(): ChatClientState {
  return {
    messages: [],
    draft: '',
    isLoading: false,
    error: null,
    metrics: {
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
    },
    model: MODEL,
    lastExchange: null,
    retryMessages: null,
    retryUserMessageId: null,
  }
}

function createMessage(role: ChatMessage['role'], content: string, tokens?: number): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    time: new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' }).format(new Date()),
    tokens,
  }
}

export function ChatClient({ mode }: ChatClientProps) {
  const [state, setState] = useState<ChatClientState>(createInitialState)
  const [isHydrated, setIsHydrated] = useState(false)
  const skipNextPersist = useRef(false)

  useEffect(() => {
    if (mode === 'new') {
      try {
        localStorage.removeItem(STORAGE_KEY)
      } catch {
        // Continue with a new in-memory conversation when storage is unavailable.
      }
      setState(createInitialState())
      setIsHydrated(true)
      return
    }

    let saved: StoredConversation | null = null
    try {
      saved = readStoredConversation(localStorage.getItem(STORAGE_KEY))
    } catch {
      saved = null
    }

    setState({
      ...createInitialState(),
      ...(saved
        ? {
            messages: saved.messages,
            metrics: saved.metrics,
            model: saved.model,
            lastExchange: saved.lastExchange,
          }
        : {}),
    })
    setIsHydrated(true)
  }, [mode])

  useEffect(() => {
    if (!isHydrated) return
    if (skipNextPersist.current) {
      skipNextPersist.current = false
      return
    }

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: 1,
          messages: state.messages,
          metrics: state.metrics,
          model: state.model,
          lastExchange: state.lastExchange,
        } satisfies StoredConversation),
      )
    } catch {
      // The chat remains usable for the current page when storage is unavailable.
    }
  }, [isHydrated, state.messages, state.metrics, state.model, state.lastExchange])

  async function requestCompletion(messages: ChatRequestMessage[], userMessageId: string) {
    setState((current) => ({
      ...current,
      isLoading: true,
      error: null,
      retryMessages: null,
      retryUserMessageId: null,
    }))

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
      })

      let result: unknown
      try {
        result = await response.json()
      } catch {
        result = null
      }

      if (!response.ok) {
        const canRetry = response.status === 429 || isRateLimited(result)
        setState((current) => ({
          ...current,
          isLoading: false,
          error: {
            message: canRetry ? RATE_LIMIT_MESSAGE : REQUEST_ERROR_MESSAGE,
            canRetry,
          },
          retryMessages: canRetry ? messages : null,
          retryUserMessageId: canRetry ? userMessageId : null,
        }))
        return
      }

      if (!isCompletionResponse(result)) {
        throw new Error('Invalid completion response')
      }

      setState((current) => {
        const messagesWithPromptUsage = current.messages.map((message) =>
          message.id === userMessageId ? { ...message, tokens: result.usage.prompt_tokens } : message,
        )

        return {
          ...current,
          messages: [
            ...messagesWithPromptUsage,
            createMessage('assistant', result.content, result.usage.completion_tokens),
          ],
          metrics: {
            promptTokens: current.metrics.promptTokens + result.usage.prompt_tokens,
            completionTokens: current.metrics.completionTokens + result.usage.completion_tokens,
            totalTokens: current.metrics.totalTokens + result.usage.total_tokens,
          },
          lastExchange: result.usage,
          model: result.model,
          isLoading: false,
          error: null,
          retryMessages: null,
          retryUserMessageId: null,
        }
      })
    } catch {
      setState((current) => ({
        ...current,
        isLoading: false,
        error: { message: REQUEST_ERROR_MESSAGE, canRetry: false },
        retryMessages: null,
        retryUserMessageId: null,
      }))
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = state.draft.trim()
    if (!isHydrated || !content || state.isLoading) return

    const userMessage = createMessage('user', content)
    const messages: ChatRequestMessage[] = [
      ...state.messages.map(({ role, content: messageContent }) => ({ role, content: messageContent })),
      { role: userMessage.role, content: userMessage.content },
    ]

    setState((current) => ({
      ...current,
      messages: [...current.messages, userMessage],
      draft: '',
      error: null,
      retryMessages: null,
      retryUserMessageId: null,
    }))
    void requestCompletion(messages, userMessage.id)
  }

  function handleRetry() {
    if (!state.retryMessages || !state.retryUserMessageId || state.isLoading) return
    void requestCompletion(state.retryMessages, state.retryUserMessageId)
  }

  function handleClear() {
    skipNextPersist.current = true
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // The in-memory conversation is still cleared.
    }
    setState(createInitialState())
  }

  const stats = {
    ...state.metrics,
    limit: emptyTokenStats.limit,
  }

  return (
    <ChatShell
      title={mode === 'new' ? 'Nueva conversación' : 'Asistente IA'}
      conversations={conversations.map((conversation) => ({ ...conversation, active: false }))}
      stats={stats}
      lastExchange={state.lastExchange ?? undefined}
      canClear={state.messages.length > 0}
      model={state.model}
      draft={state.draft}
      isLoading={state.isLoading}
      isHydrated={isHydrated}
      onDraftChange={(draft) => setState((current) => ({ ...current, draft }))}
      onSubmit={handleSubmit}
      onClear={handleClear}
    >
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
        {state.messages.length === 0 && <EmptyConversation userName="Lourdes" suggestions={suggestions} />}
        {state.messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {state.error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 text-sm text-destructive">
            <p>{state.error.message}</p>
            {state.error.canRetry && (
              <Button type="button" variant="outline" size="sm" onClick={handleRetry} disabled={state.isLoading}>
                Reintentar
              </Button>
            )}
          </div>
        )}
        {state.isLoading && <ThinkingIndicator />}
      </div>
    </ChatShell>
  )
}