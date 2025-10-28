'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { toast } from '@/hooks/use-toast'

export interface Conversation {
  id: string
  telefone: string
  nomeCliente: string | null
  status: string
  lastMessageAt: string
  unreadCount: number
  tags: string[]
  notes?: string | null
  orcamentos?: Array<{
    id: string
    status: string
    valorFinal: string
    createdAt: string
  }>
}

export interface Message {
  id: string
  conversationId: string
  content: string
  contentType: 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'AUDIO' | 'VIDEO' | 'SYSTEM' | 'STICKER'
  mediaUrl?: string | null
  mediaMimeType?: string | null
  mediaFilename?: string | null
  direction: 'INBOUND' | 'OUTBOUND'
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED'
  sentBy?: string | null
  sentAt: string
  deliveredAt?: string | null
  readAt?: string | null
}

type ConversationsFilters = {
  status?: string
  search?: string
}

export function useConversations(filters?: ConversationsFilters) {
  return useQuery<Conversation[]>({
    queryKey: ['conversations', filters],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (filters?.status) params.append('status', filters.status)
      if (filters?.search) params.append('search', filters.search)

      const response = await fetch(`/api/conversations?${params.toString()}`)

      if (!response.ok) {
        throw new Error('Erro ao buscar conversas')
      }

      return response.json()
    },
    refetchInterval: 30000,
  })
}

export function useConversation(id?: string | null) {
  return useQuery<Conversation>({
    queryKey: ['conversation', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await fetch(`/api/conversations/${id}`)

      if (!response.ok) {
        throw new Error('Erro ao buscar conversa')
      }

      return response.json()
    },
  })
}

export function useMessages(conversationId?: string | null) {
  return useQuery<Message[]>({
    queryKey: ['messages', conversationId],
    enabled: Boolean(conversationId),
    refetchInterval: 5000,
    queryFn: async () => {
      const params = new URLSearchParams({ conversationId: conversationId as string })
      const response = await fetch(`/api/messages?${params.toString()}`)

      if (!response.ok) {
        throw new Error('Erro ao buscar mensagens')
      }

      return response.json()
    },
  })
}

export function useUpdateConversation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
      const response = await fetch(`/api/conversations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error('Erro ao atualizar conversa')
      }

      return response.json()
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
      queryClient.invalidateQueries({ queryKey: ['conversation', variables.id] })
      toast({
        title: 'Conversa atualizada',
        description: 'As informacoes foram salvas com sucesso.',
      })
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro ao atualizar conversa',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}
