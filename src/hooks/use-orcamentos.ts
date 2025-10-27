import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/hooks/use-toast'
import type { OrcamentoStatus } from '@prisma/client'

export interface OrcamentoItem {
  id: string
  quantidade: number
  precoUnitario: number
  precoTotal: number
  exame: {
    id: string
    nome: string
  } | null
}

export interface Orcamento {
  id: string
  nomeCliente: string | null
  telefoneCliente: string
  valorFinal: number
  valorTotal: number
  descontoAplicado: number
  status: OrcamentoStatus
  criadoEm: string
  enviadoEm: string
  createdAt: string
  items: OrcamentoItem[]
}

export interface OrcamentoListResponse {
  data: Orcamento[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface OrcamentoFilters {
  page?: number
  limit?: number
  status?: OrcamentoStatus | 'all'
  search?: string
  startDate?: string
  endDate?: string
}

const orcamentoKeys = {
  all: ['orcamentos'] as const,
  lists: () => [...orcamentoKeys.all, 'list'] as const,
  list: (filters: OrcamentoFilters) => [...orcamentoKeys.lists(), filters] as const,
  details: (id: string) => [...orcamentoKeys.all, 'detail', id] as const,
}

function buildQueryString(filters: OrcamentoFilters) {
  const params = new URLSearchParams()
  if (filters.page) params.append('page', String(filters.page))
  if (filters.limit) params.append('limit', String(filters.limit))
  if (filters.status && filters.status !== 'all') params.append('status', filters.status)
  if (filters.search) params.append('search', filters.search)
  if (filters.startDate) params.append('startDate', filters.startDate)
  if (filters.endDate) params.append('endDate', filters.endDate)
  return params.toString()
}

export function useOrcamentos(filters: OrcamentoFilters) {
  return useQuery<OrcamentoListResponse>({
    queryKey: orcamentoKeys.list(filters),
    queryFn: async () => {
      const qs = buildQueryString(filters)
      const response = await fetch(`/api/orcamentos${qs ? `?${qs}` : ''}`)
      if (!response.ok) {
        throw new Error('Erro ao carregar orçamentos')
      }
      return response.json()
    },
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
  })
}

export function useOrcamento(id?: string) {
  return useQuery<Orcamento>({
    queryKey: id ? orcamentoKeys.details(id) : undefined,
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await fetch(`/api/orcamentos/${id}`)
      if (!response.ok) {
        throw new Error('Erro ao carregar orçamento')
      }
      return response.json()
    },
  })
}

export function useUpdateOrcamentoStatus() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: OrcamentoStatus }) => {
      const response = await fetch(`/api/orcamentos/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({}))
        throw new Error(error.error || 'Erro ao atualizar status')
      }

      return response.json()
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: orcamentoKeys.all })
      toast({
        title: 'Status atualizado',
        description: 'O orçamento foi atualizado com sucesso.',
      })
      queryClient.invalidateQueries({ queryKey: orcamentoKeys.details(variables.id) })
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro ao atualizar status',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}
