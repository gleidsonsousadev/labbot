'use client'

import { useEffect, useState } from 'react'
import { ClipboardList, Loader2 } from 'lucide-react'
import { FiltersBar } from '@/components/orcamentos/FiltersBar'
import { OrcamentosTable } from '@/components/orcamentos/OrcamentosTable'
import { OrcamentoDialog } from '@/components/orcamentos/OrcamentoDialog'
import { useOrcamentos, useUpdateOrcamentoStatus, type Orcamento, type OrcamentoFilters } from '@/hooks/use-orcamentos'
import { useToast } from '@/hooks/use-toast'

const INITIAL_FILTERS: OrcamentoFilters = {
  page: 1,
  limit: 10,
  status: 'all',
  search: '',
}

export default function OrcamentosPage() {
  const { toast } = useToast()
  const [filters, setFilters] = useState<OrcamentoFilters>(INITIAL_FILTERS)
  const [searchInput, setSearchInput] = useState('')
  const [selected, setSelected] = useState<Orcamento | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const [debouncedSearch, setDebouncedSearch] = useState('')
  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(searchInput), 500)
    return () => clearTimeout(timeout)
  }, [searchInput])

  useEffect(() => {
    setFilters((prev) => ({ ...prev, search: debouncedSearch, page: 1 }))
  }, [debouncedSearch])

  const orcamentosQuery = useOrcamentos(filters)
  const updateStatusMutation = useUpdateOrcamentoStatus()

  const handleFiltersChange = (next: OrcamentoFilters) => {
    if (next.search !== undefined) {
      setSearchInput(next.search ?? '')
    }
    setFilters((prev) => ({ ...prev, ...next }))
  }

  const handleView = (orcamento: Orcamento) => {
    setSelected(orcamento)
    setDialogOpen(true)
  }

  const handleUpdateStatus = async (status: Orcamento['status']) => {
    if (!selected) return
    try {
      await updateStatusMutation.mutateAsync({ id: selected.id, status })
      setDialogOpen(false)
    } catch (error) {
      toast({
        title: 'Erro ao atualizar status',
        description: error instanceof Error ? error.message : 'Tente novamente mais tarde.',
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">Histórico de orçamentos</h1>
          <p className="text-muted-foreground">
            Consulte e acompanhe todos os orçamentos enviados aos clientes.
          </p>
        </div>
      </header>

      <FiltersBar filters={{ ...filters, search: searchInput }} onFiltersChange={handleFiltersChange} />

      {orcamentosQuery.isError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Não foi possível carregar os orçamentos. Tente novamente mais tarde.
        </div>
      ) : (
        <OrcamentosTable
          response={orcamentosQuery.data}
          isLoading={orcamentosQuery.isLoading}
          onView={handleView}
          onPageChange={(page) => handleFiltersChange({ page })}
        />
      )}

      <OrcamentoDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setSelected(null)
        }}
        orcamento={selected ?? undefined}
        onUpdateStatus={handleUpdateStatus}
        isUpdatingStatus={updateStatusMutation.isLoading}
      />
    </div>
  )
}
