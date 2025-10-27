import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@/hooks/use-toast'

export interface Exame {
  id: string
  nome: string
  sinonimos: string[]
  codigoTUSS?: string | null
  precoNormal: number
  precoUrgente?: number | null
  precoConvenio?: number | null
  preparo?: string | null
  tempoResultado?: string | null
  ativo: boolean
  laboratoryId: string
  createdAt: string
  updatedAt: string
}

export interface ExameInput {
  nome: string
  sinonimos?: string
  codigoTUSS?: string
  precoNormal: string
  precoUrgente?: string
  precoConvenio?: string
  preparo?: string
  tempoResultado?: string
  ativo: boolean
}

const exameKeys = {
  all: ['exames'] as const,
  lists: () => [...exameKeys.all, 'list'] as const,
  list: (search?: string, ativo?: boolean | null) =>
    [...exameKeys.lists(), { search, ativo }] as const,
  detail: (id: string) => [...exameKeys.all, 'detail', id] as const,
}

export function useExames(search?: string, ativo?: boolean | null) {
  return useQuery<Exame[]>({
    queryKey: exameKeys.list(search, ativo),
    queryFn: async () => {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (ativo !== null && ativo !== undefined) params.append('ativo', String(ativo))

      const response = await fetch(`/api/exames?${params.toString()}`)
      if (!response.ok) {
        throw new Error('Erro ao buscar exames')
      }
      return response.json()
    },
  })
}

export function useExame(id?: string) {
  return useQuery<Exame>({
    queryKey: id ? exameKeys.detail(id) : undefined,
    enabled: Boolean(id),
    queryFn: async () => {
      const response = await fetch(`/api/exames/${id}`)
      if (!response.ok) {
        throw new Error('Erro ao buscar exame')
      }
      return response.json()
    },
  })
}

export function useCreateExame() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: async (data: ExameInput) => {
      const response = await fetch('/api/exames', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({}))
        throw new Error(error.error || 'Erro ao criar exame')
      }

      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: exameKeys.all })
      toast({
        title: 'Exame criado!',
        description: 'O exame foi adicionado ao catálogo.',
      })
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro ao criar exame',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

export function useUpdateExame() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ExameInput }) => {
      const response = await fetch(`/api/exames/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({}))
        throw new Error(error.error || 'Erro ao atualizar exame')
      }

      return response.json()
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: exameKeys.all })
      queryClient.invalidateQueries({ queryKey: exameKeys.detail(variables.id) })
      toast({
        title: 'Exame atualizado!',
        description: 'As alterações foram salvas.',
      })
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro ao atualizar exame',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

export function useDeleteExame() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/exames/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({}))
        throw new Error(error.error || 'Erro ao excluir exame')
      }

      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: exameKeys.all })
      toast({
        title: 'Exame excluído!',
        description: 'O exame foi removido do catálogo.',
      })
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro ao excluir exame',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}

export function useImportExames() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: async (exames: any[]) => {
      const response = await fetch('/api/exames/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exames }),
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({}))
        throw new Error(error.error || 'Erro ao importar exames')
      }

      return response.json()
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: exameKeys.all })
      toast({
        title: 'Importação concluída!',
        description: data.message ?? 'Importação realizada com sucesso.',
      })
    },
    onError: (error: Error) => {
      toast({
        title: 'Erro ao importar exames',
        description: error.message,
        variant: 'destructive',
      })
    },
  })
}
