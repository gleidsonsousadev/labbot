'use client'

/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef } from 'react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { useConversation, useMessages } from '@/hooks/use-conversations'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'

interface ChatWindowProps {
  conversationId: string
}

export function ChatWindow({ conversationId }: ChatWindowProps) {
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const { data: conversation, isLoading: isConversationLoading } = useConversation(conversationId)
  const { data: messages, isLoading: isMessagesLoading } = useMessages(conversationId)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (isConversationLoading || !conversation) {
    return <div className="flex h-full items-center justify-center text-muted-foreground">Carregando conversa...</div>
  }

  return (
    <div className="flex h-full flex-1 flex-col">
      <header className="flex items-center gap-3 border-b p-4">
        <Avatar>
          <AvatarFallback>{conversation.nomeCliente?.slice(0, 2).toUpperCase() || 'CL'}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <p className="font-semibold leading-tight">{conversation.nomeCliente || 'Cliente'}</p>
          <p className="text-sm text-muted-foreground">{conversation.telefone}</p>
        </div>
        <Badge>{conversation.status}</Badge>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/70 p-4">
        {isMessagesLoading ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Carregando mensagens...
          </div>
        ) : !messages || messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Nenhuma mensagem registrada ainda.
          </div>
        ) : (
          messages.map((message) => {
            const isOutbound = message.direction === 'OUTBOUND'
            const showImage = message.contentType === 'IMAGE' && message.mediaUrl

            return (
              <div
                key={message.id}
                className={cn('flex gap-3', {
                  'flex-row-reverse text-right': isOutbound,
                })}
              >
                <Avatar className="h-8 w-8">
                  <AvatarFallback>{isOutbound ? 'IA' : 'CL'}</AvatarFallback>
                </Avatar>

                <div
                  className={cn('max-w-[70%] rounded-lg border px-3 py-2 text-left shadow-sm', {
                    'bg-blue-50 text-blue-900': isOutbound,
                    'bg-white': !isOutbound,
                  })}
                >
                  {showImage ? (
                    <div className="space-y-2">
                      <img
                        src={message.mediaUrl ?? ''}
                        alt="Midia enviada"
                        className="max-h-64 w-full rounded-md object-cover"
                      />
                      {message.content && <p className="text-sm">{message.content}</p>}
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                  )}

                  <div className="mt-1 flex items-center justify-end gap-2 text-[11px] text-muted-foreground">
                    <span>{formatDateTime(new Date(message.sentAt))}</span>
                    {message.status === 'READ' && <span className="text-blue-600">Lido</span>}
                  </div>
                </div>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  )
}
