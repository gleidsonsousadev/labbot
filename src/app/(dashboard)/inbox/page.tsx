'use client'

import { useState } from 'react'
import { MessageSquare } from 'lucide-react'

import { ChatWindow } from '@/components/inbox/chat-window'
import { ConversationDetails } from '@/components/inbox/conversation-details'
import { ConversationsList } from '@/components/inbox/conversations-list'

export default function InboxPage() {
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null)

  return (
    <div className="flex h-[calc(100vh-4rem)] min-h-[600px] bg-white">
      <div className="w-[320px] flex-shrink-0">
        <ConversationsList selectedId={selectedConversationId ?? undefined} onSelect={setSelectedConversationId} />
      </div>

      <div className="flex-1">
        {selectedConversationId ? (
          <ChatWindow conversationId={selectedConversationId} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center text-muted-foreground">
            <MessageSquare className="h-14 w-14 opacity-50" />
            <div>
              <h2 className="text-lg font-semibold text-foreground">Selecione uma conversa</h2>
              <p className="text-sm">As mensagens do WhatsApp aparecem aqui em tempo real.</p>
            </div>
          </div>
        )}
      </div>

      {selectedConversationId && (
        <div className="w-[300px] flex-shrink-0 bg-slate-50">
          <ConversationDetails conversationId={selectedConversationId} />
        </div>
      )}
    </div>
  )
}
