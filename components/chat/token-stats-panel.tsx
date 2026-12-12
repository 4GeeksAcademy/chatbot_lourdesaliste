import { ArrowDownToLine, ArrowUpFromLine, X } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { LastExchange, TokenStats } from '@/lib/chat-sample-data'

type TokenStatsPanelProps = {
  stats: TokenStats
  lastExchange?: LastExchange
  toggleId: string
  className?: string
}

const format = (value: number) => value.toLocaleString('es-ES')

export function TokenStatsPanel({ stats, lastExchange, toggleId, className }: TokenStatsPanelProps) {
  const total = stats.totalTokens
  const isEmpty = total === 0
  const promptShare = isEmpty ? 0 : Math.min(100, Math.round((stats.promptTokens / total) * 100))
  const completionShare = isEmpty ? 0 : Math.min(100, Math.round((stats.completionTokens / total) * 100))
  const usage = stats.limit <= 0 ? 0 : Math.min(100, Math.round((total / stats.limit) * 100))

  return (
    <aside
      aria-label="Estadísticas de tokens"
      className={cn('flex w-80 shrink-0 flex-col border-l border-border bg-sidebar', className)}
    >
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-5">
        <h2 className="text-sm font-semibold">Consumo de tokens</h2>
        <label
          htmlFor={toggleId}
          className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'cursor-pointer xl:hidden')}
        >
          <X aria-hidden="true" />
          <span className="sr-only">Cerrar estadísticas</span>
        </label>
      </div>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-5">
        <section aria-labelledby="total-tokens" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p id="total-tokens" className="text-xs font-medium text-muted-foreground">
              Total acumulado de la sesión
            </p>
            <p className="font-mono text-4xl font-semibold tracking-tight">{format(total)}</p>
          </div>

          <div className="flex flex-col gap-2">
            <div
              className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-muted"
              role="img"
              aria-label={isEmpty ? 'Sin consumo de tokens todavía' : `Entrada ${promptShare}%, salida ${completionShare}%`}
            >
              {!isEmpty && (
                <>
                  <span className="h-full rounded-l-full bg-primary" style={{ width: `${promptShare}%` }} />
                  <span className="h-full rounded-r-full bg-output" style={{ width: `${completionShare}%` }} />
                </>
              )}
            </div>
            <div className="flex justify-between font-mono text-xs text-muted-foreground">
              <span>{promptShare}% entrada</span>
              <span>{completionShare}% salida</span>
            </div>
          </div>
        </section>

        <dl className="grid grid-cols-2 gap-3">
          <StatCard
            icon={<ArrowUpFromLine className="size-4" aria-hidden="true" />}
            label="Entrada"
            sublabel="prompt"
            value={format(stats.promptTokens)}
            tone="prompt"
          />
          <StatCard
            icon={<ArrowDownToLine className="size-4" aria-hidden="true" />}
            label="Salida"
            sublabel="completion"
            value={format(stats.completionTokens)}
            tone="completion"
          />
        </dl>

        <section aria-labelledby="session-limit" className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
          <div className="flex items-baseline justify-between">
            <h3 id="session-limit" className="text-xs font-medium text-muted-foreground">
              Límite de la sesión
            </h3>
            <span className="font-mono text-xs text-muted-foreground">
              {format(total)} / {format(stats.limit)}
            </span>
          </div>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={usage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-labelledby="session-limit"
          >
            <span className="block h-full rounded-full bg-foreground" style={{ width: `${usage}%` }} />
          </div>
          <p className="text-xs text-muted-foreground">{usage}% utilizado</p>
        </section>

        <section aria-labelledby="last-exchange" className="flex flex-col gap-3">
          <h3 id="last-exchange" className="text-xs font-medium text-muted-foreground">
            Último intercambio
          </h3>
          {lastExchange ? (
            <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card text-sm">
              <BreakdownRow label="Tokens de prompt" value={format(lastExchange.prompt_tokens)} tone="prompt" />
              <BreakdownRow
                label="Tokens de completion"
                value={format(lastExchange.completion_tokens)}
                tone="completion"
              />
              <BreakdownRow label="Total del intercambio" value={format(lastExchange.total_tokens)} tone="prompt" />
            </ul>
          ) : (
            <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm leading-relaxed text-muted-foreground">
              Aún no hay intercambios. Envía tu primer mensaje para ver el desglose.
            </p>
          )}
        </section>
      </div>
    </aside>
  )
}

function StatCard({
  icon,
  label,
  sublabel,
  value,
  tone,
}: {
  icon: React.ReactNode
  label: string
  sublabel: string
  value: string
  tone: 'prompt' | 'completion'
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <span
        className={cn(
          'flex size-8 items-center justify-center rounded-lg',
          tone === 'prompt' ? 'bg-accent text-accent-foreground' : 'bg-output/20 text-output-foreground',
        )}
      >
        {icon}
      </span>
      <div className="flex flex-col gap-0.5">
        <dt className="text-xs text-muted-foreground">
          {label} <span className="font-mono">({sublabel})</span>
        </dt>
        <dd className="font-mono text-xl font-semibold">{value}</dd>
      </div>
    </div>
  )
}

function BreakdownRow({ label, value, tone }: { label: string; value: string; tone: 'prompt' | 'completion' }) {
  return (
    <li className="flex items-center justify-between gap-2 px-4 py-2.5">
      <span className="flex items-center gap-2">
        <span
          className={cn('size-1.5 rounded-full', tone === 'prompt' ? 'bg-primary' : 'bg-output')}
          aria-hidden="true"
        />
        {label}
      </span>
      <span className="font-mono text-muted-foreground">{value}</span>
    </li>
  )
}
