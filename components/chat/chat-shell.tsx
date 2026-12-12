import { ChatHeader } from '@/components/chat/chat-header'
import { ChatInput } from '@/components/chat/chat-input'
import { ChatSidebar } from '@/components/chat/chat-sidebar'
import { TokenStatsPanel } from '@/components/chat/token-stats-panel'
import type { Conversation, LastExchange, TokenStats } from '@/lib/chat-sample-data'
import type { FormEvent } from 'react'

const SIDEBAR_TOGGLE = 'toggle-sidebar'
const STATS_TOGGLE = 'toggle-stats'

type ChatShellProps = {
  title: string
  conversations: Conversation[]
  stats: TokenStats
  lastExchange?: LastExchange
  canClear?: boolean
  model: string
  draft: string
  isLoading: boolean
  isHydrated: boolean
  onDraftChange: (draft: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onClear: () => void
  children: React.ReactNode
}

export function ChatShell({
  title,
  conversations,
  stats,
  lastExchange,
  canClear = true,
  model,
  draft,
  isLoading,
  isHydrated,
  onDraftChange,
  onSubmit,
  onClear,
  children,
}: ChatShellProps) {
  return (
    <div className="relative flex h-dvh overflow-hidden">
      {/* Toggles solo-CSS para los paneles en móvil (sin estado de React) */}
      <input id={SIDEBAR_TOGGLE} type="checkbox" className="peer/sidebar sr-only" aria-label="Mostrar historial" />
      <input id={STATS_TOGGLE} type="checkbox" className="peer/stats sr-only" aria-label="Mostrar estadísticas" />

      <label
        htmlFor={SIDEBAR_TOGGLE}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 bg-foreground/30 opacity-0 transition-opacity peer-checked/sidebar:pointer-events-auto peer-checked/sidebar:opacity-100 lg:hidden"
      />
      <label
        htmlFor={STATS_TOGGLE}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 bg-foreground/30 opacity-0 transition-opacity peer-checked/stats:pointer-events-auto peer-checked/stats:opacity-100 xl:hidden"
      />

      <ChatSidebar
        conversations={conversations}
        toggleId={SIDEBAR_TOGGLE}
        className="fixed inset-y-0 left-0 z-40 -translate-x-full transition-transform duration-300 peer-checked/sidebar:translate-x-0 lg:static lg:translate-x-0"
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <ChatHeader
          title={title}
          sidebarToggleId={SIDEBAR_TOGGLE}
          statsToggleId={STATS_TOGGLE}
          canClear={canClear}
          model={model}
          onClear={onClear}
        />

        <section aria-label="Mensajes" className="flex flex-1 flex-col overflow-y-auto">
          {children}
        </section>

        <ChatInput
          value={draft}
          isLoading={isLoading}
          isHydrated={isHydrated}
          onChange={onDraftChange}
          onSubmit={onSubmit}
        />
      </main>

      <TokenStatsPanel
        stats={stats}
        lastExchange={lastExchange}
        toggleId={STATS_TOGGLE}
        className="fixed inset-y-0 right-0 z-40 max-w-[90vw] translate-x-full transition-transform duration-300 peer-checked/stats:translate-x-0 xl:static xl:translate-x-0"
      />
    </div>
  )
}
