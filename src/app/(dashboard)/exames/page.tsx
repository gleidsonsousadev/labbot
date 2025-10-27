'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { PlusCircle, Upload, FileDown, FlaskConical, ClipboardList } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Separator } from '@/components/ui/separator'
import { ExamesTable, type ExameTableRow } from '@/components/exames/ExamesTable'
import { ExameDialog } from '@/components/exames/ExameDialog'
import { ImportExamesDialog } from '@/components/exames/ImportExamesDialog'
import {
  useCreateExame,
  useDeleteExame,
  useExames,
  useImportExames,
  useUpdateExame,
  type ExameInput,
} from '@/hooks/use-exames'
import { useToast } from '@/hooks/use-toast'
import { formatCurrency } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

const FILTER_OPTIONS = [
  { label: 'Todos', value: 'all' },
  { label: 'Ativos', value: 'true' },
  { label: 'Inativos', value: 'false' },
]

function mapExameToForm(
  exame: ExameTableRow & {
    precoUrgente?: number | null
    precoConvenio?: number | null
    preparo?: string | null
    tempoResultado?: string | null
  }
): ExameInput {
  return {
    nome: exame.nome,
    sinonimos: exame.sinonimos?.join(', ') ?? '',
    codigoTUSS: exame.codigoTUSS ?? '',
    precoNormal: Number(exame.precoNormal ?? 0).toString(),
    precoUrgente: exame.precoUrgente != null ? Number(exame.precoUrgente).toString() : '',
    precoConvenio: exame.precoConvenio != null ? Number(exame.precoConvenio).toString() : '',
    preparo: exame.preparo ?? '',
    tempoResultado: exame.tempoResultado ?? '',
    ativo: exame.ativo,
  }
}

export default function ExamesPage() {
  const { toast } = useToast()
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'true' | 'false'>('all')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [selectedExame, setSelectedExame] = useState<any>(null)
  const [examToDelete, setExamToDelete] = useState<ExameTableRow | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search), 500)
    return () => clearTimeout(timeout)
  }, [search])

  const ativoFilterValue = useMemo(() => {
    if (statusFilter === 'all') return null
    return statusFilter === 'true'
  }, [statusFilter])

  const examesQuery = useExames(debouncedSearch, ativoFilterValue)

  const createMutation = useCreateExame()
  const updateMutation = useUpdateExame()
  const deleteMutation = useDeleteExame()
  const importMutation = useImportExames()

  const handleCreate = useCallback(
    async (data: ExameInput) => {
      await createMutation.mutateAsync(data)
      setIsCreateOpen(false)
    },
    [createMutation]
  )

  const handleUpdate = useCallback(
    async (data: ExameInput) => {
      if (!selectedExame) return
      await updateMutation.mutateAsync({ id: selectedExame.id, data })
      setIsEditOpen(false)
    },
    [selectedExame, updateMutation]
  )

  const handleDelete = useCallback(async () => {
    if (!examToDelete) return
    await deleteMutation.mutateAsync(examToDelete.id)
    setExamToDelete(null)
  }, [deleteMutation, examToDelete])

  const handleImport = useCallback(
    async (rows: any[]) => {
      await importMutation.mutateAsync(rows)
      setIsImportOpen(false)
    },
    [importMutation]
  )

  const tableData: ExameTableRow[] =
    examesQuery.data?.map((exame) => ({
      id: exame.id,
      nome: exame.nome,
      codigoTUSS: exame.codigoTUSS,
      sinonimos: exame.sinonimos,
      precoNormal: Number(exame.precoNormal ?? 0),
      precoUrgente: exame.precoUrgente ?? null,
      precoConvenio: exame.precoConvenio ?? null,
      preparo: exame.preparo ?? null,
      tempoResultado: exame.tempoResultado ?? null,
      ativo: exame.ativo,
    })) ?? []

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold">Catálogo de Exames</h1>
          <p className="text-base text-muted-foreground">
            Gerencie os procedimentos e preços disponíveis para os orçamentos.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="outline" onClick={() => setIsImportOpen(true)} disabled={importMutation.isLoading}>
            <Upload className="mr-2 h-4 w-4" />
            Importar CSV
          </Button>
          <Button asChild>
            <a href="/api/exames/export" target="_blank" rel="noopener noreferrer">
              <FileDown className="mr-2 h-4 w-4" />
              Exportar
            </a>
          </Button>
          <Button onClick={() => setIsCreateOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Novo exame
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border bg-card p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 items-center gap-3">
          <Input
            placeholder="Buscar por nome ou código TUSS"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full md:max-w-sm"
          />
          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as typeof statusFilter)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrar" />
            </SelectTrigger>
            <SelectContent>
              {FILTER_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <FlaskConical className="h-4 w-4" />
          {tableData.length} exames cadastrados
        </div>
      </div>

      {examesQuery.isLoading ? (
        <div className="space-y-3 rounded-lg border bg-muted/40 p-6">
          <div className="h-6 w-1/3 animate-pulse rounded bg-muted" />
          <div className="h-6 w-full animate-pulse rounded bg-muted" />
          <div className="h-6 w-full animate-pulse rounded bg-muted" />
          <div className="h-6 w-2/3 animate-pulse rounded bg-muted" />
        </div>
      ) : (
        <ExamesTable
          data={tableData}
          onEdit={(exame) => {
            setSelectedExame(exame)
            setIsEditOpen(true)
          }}
          onDelete={(exame) => setExamToDelete(exame)}
          onView={(exame) => {
            setSelectedExame(exame)
            setDetailsOpen(true)
          }}
        />
      )}

      <ExameDialog
        title="Cadastrar novo exame"
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSubmit={handleCreate}
        isLoading={createMutation.isLoading}
      />

      <ExameDialog
        title="Editar exame"
        open={isEditOpen}
        onOpenChange={(open) => {
          setIsEditOpen(open)
          if (!open) setSelectedExame(null)
        }}
        defaultValues={selectedExame ? mapExameToForm(selectedExame) : undefined}
        onSubmit={handleUpdate}
        isLoading={updateMutation.isLoading}
      />

      <ImportExamesDialog
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        onImport={handleImport}
        isLoading={importMutation.isLoading}
      />

      <AlertDialog open={Boolean(examToDelete)} onOpenChange={(open) => !open && setExamToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir exame</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover o exame{' '}
              <span className="font-medium">{examToDelete?.nome}</span>? Essa ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isLoading}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteMutation.isLoading}
              onClick={(event) => {
                event.preventDefault()
                handleDelete().catch((error) =>
                  toast({
                    title: 'Erro ao excluir exame',
                    description: error instanceof Error ? error.message : 'Tente novamente mais tarde.',
                    variant: 'destructive',
                  })
                )
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Sheet open={detailsOpen} onOpenChange={setDetailsOpen}>
        <SheetContent className="w-full max-w-md space-y-6">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5" /> Detalhes do exame
            </SheetTitle>
          </SheetHeader>

          {selectedExame ? (
            <div className="space-y-4 text-sm">
              <div>
                <p className="text-xs uppercase text-muted-foreground">Nome</p>
                <p className="text-base font-medium">{selectedExame.nome}</p>
              </div>

              <div>
                <p className="text-xs uppercase text-muted-foreground">Código TUSS</p>
                <p className="text-base">{selectedExame.codigoTUSS || '—'}</p>
              </div>

              <div className="grid gap-3 rounded-lg border bg-muted/30 p-3">
                <div className="flex justify-between text-sm">
                  <span>Preço normal</span>
                  <span className="font-medium">{formatCurrency(Number(selectedExame.precoNormal ?? 0))}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span>Preço urgente</span>
                  <span>
                    {selectedExame.precoUrgente != null
                      ? formatCurrency(Number(selectedExame.precoUrgente))
                      : '—'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Preço convênio</span>
                  <span>
                    {selectedExame.precoConvenio != null
                      ? formatCurrency(Number(selectedExame.precoConvenio))
                      : '—'}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs uppercase text-muted-foreground">Sinônimos</p>
                {selectedExame.sinonimos?.length ? (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {selectedExame.sinonimos.map((sinonimo: string) => (
                      <Badge key={sinonimo} variant="outline">
                        {sinonimo}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-base">—</p>
                )}
              </div>

              <div>
                <p className="text-xs uppercase text-muted-foreground">Preparo</p>
                <p className="text-base">{selectedExame.preparo || '—'}</p>
              </div>

              <div>
                <p className="text-xs uppercase text-muted-foreground">Tempo de resultado</p>
                <p className="text-base">{selectedExame.tempoResultado || '—'}</p>
              </div>

              <div>
                <p className="text-xs uppercase text-muted-foreground">Status</p>
                {selectedExame.ativo ? (
                  <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Ativo</Badge>
                ) : (
                  <Badge variant="secondary" className="bg-red-100 text-red-700 hover:bg-red-100">
                    Inativo
                  </Badge>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Selecione um exame para visualizar os detalhes.</p>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
