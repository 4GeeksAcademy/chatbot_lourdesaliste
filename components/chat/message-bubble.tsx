import { Copy, RotateCcw, Sparkles, ThumbsUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { ChatMessage } from '@/lib/chat-sample-data'

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'

  if (isUser) {
    return (
      <article aria-label="Mensaje del usuario" className="flex justify-end">
        <div className="flex max-w-[85%] flex-col items-end gap-1 md:max-w-[75%]">
          <div className="rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed text-pretty text-primary-foreground">
            {message.content}
          </div>
          <MessageMeta time={message.time} tokens={message.tokens} label="entrada" />
        </div>
      </article>
    )
  }

  return (
    <article aria-label="Respuesta del asistente" className="flex gap-3">
      <span
        className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-primary"
        aria-hidden="true"
      >
        <Sparkles className="size-4" />
      </span>
      <div className="flex min-w-0 max-w-[85%] flex-col gap-1 md:max-w-[75%]">
        <div className="rounded-2xl rounded-tl-md border border-border bg-card px-4 py-3 text-sm leading-relaxed whitespace-pre-line text-pretty text-card-foreground shadow-sm">
          {message.content}
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <MessageMeta time={message.time} tokens={message.tokens} label="salida" />
          <div className="ml-1 flex items-center">
            <Button variant="ghost" size="icon-sm" aria-label="Copiar respuesta">
              <Copy aria-hidden="true" />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Regenerar respuesta">
              <RotateCcw aria-hidden="true" />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Respuesta útil">
              <ThumbsUp aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}

function MessageMeta({ time, tokens, label }: { time: string; tokens?: number; label: 'entrada' | 'salida' }) {
  return (
    <p className="flex items-center gap-2 px-1 text-xs text-muted-foreground">
      <time>{time}</time>
      {tokens !== undefined && (
        <>
          <span aria-hidden="true">·</span>
          <span className="flex items-center gap-1 font-mono">
            <span
              className={cn('size-1.5 rounded-full', label === 'entrada' ? 'bg-primary' : 'bg-output')}
              aria-hidden="true"
            />
            {tokens} tokens de {label}
          </span>
        </>
      )}
    </p>
  )
}
