import { BarChart3, ChevronDown, PanelLeft, Trash2 } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type ChatHeaderProps = {
  title: string
  sidebarToggleId: string
  statsToggleId: string
  model: string
  onClear: () => void
  canClear?: boolean
}

export function ChatHeader({ title, sidebarToggleId, statsToggleId, model, onClear, canClear = true }: ChatHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/80 px-3 backdrop-blur md:px-5">
      <label
        htmlFor={sidebarToggleId}
        className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'cursor-pointer lg:hidden')}
      >
        <PanelLeft aria-hidden="true" />
        <span className="sr-only">Abrir historial</span>
      </label>

      <div className="flex min-w-0 flex-1 flex-col">
        <h1 className="truncate text-sm font-semibold">{title}</h1>
        <button
          type="button"
          className="flex w-fit items-center gap-1 rounded text-xs text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
        >
          <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
          Modelo: {model}
          <ChevronDown className="size-3" aria-hidden="true" />
        </button>
      </div>

      <label
        htmlFor={statsToggleId}
        className={cn(buttonVariants({ variant: 'outline', size: 'icon' }), 'cursor-pointer xl:hidden')}
      >
        <BarChart3 aria-hidden="true" />
        <span className="sr-only">Ver estadísticas de tokens</span>
      </label>

      <Button variant="destructive" className="h-8 gap-1.5" disabled={!canClear} onClick={onClear}>
        <Trash2 aria-hidden="true" />
        <span className="hidden sm:inline">Borrar conversación</span>
        <span className="sr-only sm:hidden">Borrar conversación</span>
      </Button>
    </header>
  )
}
