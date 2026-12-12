import type { Metadata } from 'next'
import { ChatClient } from '@/components/chat/chat-client'

export const metadata: Metadata = {
  title: 'Nueva conversación — Asistente IA',
}

export default function NewConversationPage() {
  return <ChatClient mode="new" />
}
