'use client'

import { useEffect, useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { useConversation, useUpdateConversation } from '@/hooks/use-conversations'
import { formatCurrency, formatDateTime } from '@/lib/format'

interface ConversationDetailsProps {
  conversationId: string
}

export function ConversationDetails({ conversationId }: ConversationDetailsProps) {
  const { data: conversation, isLoading } = useConversation(conversationId)
  const updateConversation = useUpdateConversation()
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (conversation) {
      setNotes(conversation.notes ?? '')
    }
  }, [conversation])

  if (isLoading || !conversation) {
    return (
      <aside className="flex h-full flex-col gap-4 border-l p-4 text-sm text-muted-foreground">
        Carregando detalhes...
      </aside>
    )
  }

  const handleSaveNotes = () => {
    updateConversation.mutate({
      id: conversation.id,
      data: { notes },
    })
  }

  return (
    <aside className="flex h-full flex-col gap-6 border-l p-4 text-sm">
      <section>
        <h3 className="mb-3 text-sm font-semibold uppercase text-muted-foreground">Cliente</h3>
        <div className="space-y-2 rounded-lg border bg-white p-3">
          <div>
            <span className="text-xs text-muted-foreground">Nome</span>
            <p className="font-medium">{conversation.nomeCliente || 'Nao informado'}</p>
          </div>
          <div>
            <span className="text-xs text-muted-foreground">Telefone</span>
            <p className="font-medium">{conversation.telefone}</p>
          </div>
          <div>
            <span className="text-xs text-muted-foreground">Status</span>
            <div className="mt-1">
              <Badge variant="outline" className={getStatusBadgeClass(conversation.status)}>
                {conversation.status}
              </Badge>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold uppercase text-muted-foreground">Tags</h3>
        <div className="rounded-lg border bg-white p-3">
          {conversation.tags?.length ? (
            <div className="flex flex-wrap gap-2">
              {conversation.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">Sem tags cadastradas</p>
          )}
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold uppercase text-muted-foreground">Notas internas</h3>
        <Textarea
          rows={5}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Adicione observacoes sobre este cliente..."
        />
        <Button size="sm" className="mt-2" onClick={handleSaveNotes} disabled={updateConversation.isPending}>
          Salvar notas
        </Button>
      </section>

      <Separator />

      <section>
        <h3 className="mb-3 text-sm font-semibold uppercase text-muted-foreground">Orcamentos</h3>
        {conversation.orcamentos?.length ? (
          <div className="space-y-3">
            {conversation.orcamentos.map((orcamento) => (
              <div key={orcamento.id} className="rounded-lg border bg-white p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{formatCurrency(Number(orcamento.valorFinal))}</span>
                  <Badge variant="outline">{orcamento.status}</Badge>
                </div>
                <p className="mt-1 text-muted-foreground">{formatDateTime(new Date(orcamento.createdAt))}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">Nenhum orcamento gerado ainda.</p>
        )}
      </section>
    </aside>
  )
}

function getStatusBadgeClass(status: string) {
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
