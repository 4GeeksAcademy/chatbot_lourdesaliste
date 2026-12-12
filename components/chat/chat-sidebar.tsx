import Link from 'next/link'
import { MessageSquare, PenSquare, Search, Settings, Sparkles, X } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Conversation } from '@/lib/chat-sample-data'

type ChatSidebarProps = {
  conversations: Conversation[]
  toggleId: string
  className?: string
}

const groups: Conversation['group'][] = ['Hoy', 'Ayer', 'Últimos 7 días']

export function ChatSidebar({ conversations, toggleId, className }: ChatSidebarProps) {
  return (
    <aside
      aria-label="Historial de conversaciones"
      className={cn(
        'flex w-72 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold tracking-tight">Asistente IA</span>
        </div>
        <label
          htmlFor={toggleId}
          className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'cursor-pointer lg:hidden')}
        >
          <X aria-hidden="true" />
          <span className="sr-only">Cerrar historial</span>
        </label>
      </div>

      <div className="flex flex-col gap-2 px-3">
        <Link href="/nueva" className={cn(buttonVariants(), 'h-10 w-full justify-start gap-2 px-3')}>
          <PenSquare aria-hidden="true" />
          Nueva conversación
        </Link>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <label htmlFor="search-conversations" className="sr-only">
            Buscar conversaciones
          </label>
          <input
            id="search-conversations"
            type="search"
            placeholder="Buscar conversaciones"
            className="h-9 w-full rounded-lg border border-input bg-card pr-3 pl-9 text-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
          />
        </div>
      </div>

      <nav aria-label="Conversaciones recientes" className="mt-4 flex-1 overflow-y-auto px-3 pb-4">
        <div className="flex flex-col gap-5">
          {groups.map((group) => {
            const items = conversations.filter((c) => c.group === group)
            if (items.length === 0) return null
            return (
              <section key={group} className="flex flex-col gap-1">
                <h2 className="px-3 pb-1 text-xs font-medium text-muted-foreground">{group}</h2>
                <ul className="flex flex-col gap-0.5">
                  {items.map((conversation) => (
                    <li key={conversation.id}>
                      <Link
                        href="/"
                        aria-current={conversation.active ? 'page' : undefined}
                        className={cn(
                          'group flex items-start gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-sidebar-accent focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none',
                          conversation.active && 'bg-sidebar-accent shadow-sm ring-1 ring-sidebar-border',
                        )}
                      >
                        <MessageSquare
                          className={cn(
                            'mt-0.5 size-4 shrink-0 text-muted-foreground',
                            conversation.active && 'text-primary',
                          )}
                          aria-hidden="true"
                        />
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate font-medium">{conversation.title}</span>
                          <span className="truncate text-xs text-muted-foreground">{conversation.preview}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      </nav>

      <div className="flex items-center gap-3 border-t border-sidebar-border px-4 py-3">
        <span
          className="flex size-8 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground"
          aria-hidden="true"
        >
          LM
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium">Lourdes M.</span>
          <span className="truncate text-xs text-muted-foreground">Plan gratuito</span>
        </span>
        <Button variant="ghost" size="icon" aria-label="Ajustes">
          <Settings aria-hidden="true" />
        </Button>
      </div>
    </aside>
  )
}
