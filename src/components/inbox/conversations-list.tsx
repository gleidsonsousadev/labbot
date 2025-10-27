'use client'

import { useState } from 'react'
import { MessageCircle, Search } from 'lucide-react'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatRelativeTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useConversations } from '@/hooks/use-conversations'

interface ConversationsListProps {
  selectedId?: string
  onSelect: (id: string) => void
}

export function ConversationsList({ selectedId, onSelect }: ConversationsListProps) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')

  const { data: conversations, isLoading } = useConversations({
    search: search || undefined,
    status: status === 'all' ? undefined : status,
  })

  return (
    <div className="flex h-full flex-col border-r">
      <div className="border-b p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            placeholder="Buscar conversas..."
            className="pl-9"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger aria-label="Filtrar por status">
            <SelectValue placeholder="Filtrar por status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="ACTIVE">Ativas</SelectItem>
            <SelectItem value="WAITING">Aguardando</SelectItem>
            <SelectItem value="QUOTED">Cotadas</SelectItem>
            <SelectItem value="SCHEDULED">Agendadas</SelectItem>
            <SelectItem value="CLOSED">Finalizadas</SelectItem>
            <SelectItem value="ARCHIVED">Arquivadas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <MessageCircle className="h-8 w-8 animate-pulse opacity-60" />
            <span>Carregando conversas...</span>
          </div>
        ) : !conversations || conversations.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground">
            <MessageCircle className="h-8 w-8 opacity-60" />
            <p>Nenhuma conversa encontrada</p>
          </div>
        ) : (
          conversations.map((conversation) => {
            const initials = conversation.nomeCliente?.slice(0, 2).toUpperCase() || conversation.telefone.slice(-2)

            return (
              <button
                key={conversation.id}
                type="button"
                onClick={() => onSelect(conversation.id)}
                className={cn(
                  'w-full border-b px-4 py-3 text-left transition-colors hover:bg-muted/60',
                  selectedId === conversation.id && 'bg-muted',
                )}
              >
                <div className="flex items-start gap-3">
                  <Avatar>
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium">
                        {conversation.nomeCliente || conversation.telefone}
                      </p>
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeTime(new Date(conversation.lastMessageAt))}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={getStatusClass(conversation.status)}
                      >
                        {getStatusLabel(conversation.status)}
                      </Badge>
                      {conversation.unreadCount > 0 && (
                        <Badge variant="destructive" className="text-[10px]">
                          {conversation.unreadCount}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    ACTIVE: 'Ativa',
    WAITING: 'Aguardando',
    QUOTED: 'Cotada',
    SCHEDULED: 'Agendada',
    CLOSED: 'Finalizada',
    ARCHIVED: 'Arquivada',
  }

  return labels[status] ?? status
}

function getStatusClass(status: string) {
  switch (status) {
    case 'WAITING':
      return 'border-amber-200 bg-amber-100 text-amber-800'
    case 'QUOTED':
      return 'border-blue-200 bg-blue-50 text-blue-700'
    case 'SCHEDULED':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700'
    case 'CLOSED':
      return 'border-gray-200 bg-gray-100 text-gray-700'
    case 'ARCHIVED':
      return 'border-slate-200 bg-slate-100 text-slate-600'
    default:
      return 'border-blue-200 bg-blue-50 text-blue-700'
  }
}
