import { Sparkles } from 'lucide-react'

export function ThinkingIndicator() {
  return (
    <div role="status" aria-live="polite" className="flex gap-3">
      <span
        className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-primary/30 bg-accent text-primary"
        aria-hidden="true"
      >
        <Sparkles className="size-4 animate-pulse motion-reduce:animate-none" />
      </span>
      <div className="flex items-center gap-3 rounded-2xl rounded-tl-md border border-border bg-card px-4 py-3 shadow-sm">
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="thinking-dot size-1.5 rounded-full bg-primary" />
          <span className="thinking-dot size-1.5 rounded-full bg-primary [animation-delay:150ms]" />
          <span className="thinking-dot size-1.5 rounded-full bg-primary [animation-delay:300ms]" />
        </span>
        <span className="text-sm text-muted-foreground">La IA está pensando...</span>
      </div>
    </div>
  )
}
