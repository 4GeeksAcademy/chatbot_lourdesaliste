import { ArrowUp, Paperclip } from 'lucide-react'
import type { ChangeEvent, FormEvent, KeyboardEvent } from 'react'
import { Button } from '@/components/ui/button'

type ChatInputProps = {
  value: string
  isLoading: boolean
  isHydrated: boolean
  onChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function ChatInput({ value, isLoading, isHydrated, onChange, onSubmit }: ChatInputProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <div className="shrink-0 border-t border-border bg-background px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6">
      <form className="mx-auto flex max-w-3xl flex-col gap-2" onSubmit={onSubmit}>
        <div className="flex items-end gap-2 rounded-2xl border border-input bg-card p-2 shadow-sm transition-shadow focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20">
          <Button type="button" variant="ghost" size="icon-lg" aria-label="Adjuntar archivo" className="rounded-xl">
            <Paperclip aria-hidden="true" />
          </Button>
          <label htmlFor="chat-message" className="sr-only">
            Escribe tu mensaje
          </label>
          <textarea
            id="chat-message"
            name="message"
            rows={1}
            value={value}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!isHydrated || isLoading}
            placeholder="Escribe tu mensaje..."
            className="max-h-40 min-h-9 flex-1 resize-none bg-transparent py-2 text-sm leading-relaxed placeholder:text-muted-foreground focus:outline-none [field-sizing:content]"
          />
          <Button
            type="submit"
            size="icon-lg"
            aria-label="Enviar mensaje"
            className="rounded-xl"
            disabled={!isHydrated || isLoading || !value.trim()}
          >
            <ArrowUp aria-hidden="true" />
          </Button>
        </div>
        <p className="text-center text-xs text-muted-foreground">
          <kbd className="font-mono">Enter</kbd> para enviar · <kbd className="font-mono">Shift + Enter</kbd> para
          nueva línea
        </p>
      </form>
    </div>
  )
}
