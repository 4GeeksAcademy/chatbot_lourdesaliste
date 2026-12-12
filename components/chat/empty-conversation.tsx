import { ArrowUpRight, Code2, FileText, Lightbulb, ListChecks, Sparkles } from 'lucide-react'
import type { Suggestion } from '@/lib/chat-sample-data'

const icons = {
  write: FileText,
  code: Code2,
  plan: ListChecks,
  ideas: Lightbulb,
} satisfies Record<Suggestion['kind'], React.ComponentType<{ className?: string }>>

type EmptyConversationProps = {
  userName: string
  suggestions: Suggestion[]
}

export function EmptyConversation({ userName, suggestions }: EmptyConversationProps) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-10 px-4 py-10 md:px-6">
      <div className="flex flex-col items-center gap-5 text-center">
        <span className="relative flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
          <Sparkles className="size-6" aria-hidden="true" />
          <span
            className="absolute -right-1 -bottom-1 size-4 rounded-full border-2 border-background bg-output"
            aria-hidden="true"
          />
        </span>
        <div className="flex flex-col gap-2">
          <h2 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">
            Hola, {userName}. ¿En qué te ayudo hoy?
          </h2>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground md:text-base">
            Escribe una pregunta o elige una sugerencia para empezar. El consumo de tokens aparecerá en el panel de
            estadísticas a medida que converses.
          </p>
        </div>
      </div>

      <section aria-labelledby="suggestions-heading" className="flex flex-col gap-3">
        <h3 id="suggestions-heading" className="px-1 text-xs font-medium text-muted-foreground">
          Sugerencias para empezar
        </h3>
        <ul className="grid gap-3 sm:grid-cols-2">
          {suggestions.map((suggestion) => {
            const Icon = icons[suggestion.kind]
            return (
              <li key={suggestion.title}>
                <button
                  type="button"
                  className="group flex h-full w-full items-start gap-3 rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-sm font-medium">{suggestion.title}</span>
                    <span className="text-pretty text-xs leading-relaxed text-muted-foreground">
                      {suggestion.prompt}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                    aria-hidden="true"
                  />
                </button>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
