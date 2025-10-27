'use client'

import { useMemo, useState } from 'react'
import {
  ColumnDef,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Pencil, Trash2, Eye } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

export interface ExameTableRow {
  id: string
  nome: string
  codigoTUSS?: string | null
  sinonimos: string[]
  precoNormal: number
  precoUrgente?: number | null
  precoConvenio?: number | null
  preparo?: string | null
  tempoResultado?: string | null
  ativo: boolean
}

interface ExamesTableProps {
  data: ExameTableRow[]
  onEdit: (exame: ExameTableRow) => void
  onDelete: (exame: ExameTableRow) => void
  onView: (exame: ExameTableRow) => void
}

export function ExamesTable({ data, onEdit, onDelete, onView }: ExamesTableProps) {
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState<SortingState>([])

  const columns: ColumnDef<ExameTableRow>[] = useMemo(
    () => [
      {
        accessorKey: 'nome',
        header: 'Exame',
        cell: ({ row }) => (
          <div className="space-y-1">
            <p className="font-medium leading-none">{row.original.nome}</p>
            <p className="text-xs text-muted-foreground">
              {row.original.codigoTUSS ? `TUSS: ${row.original.codigoTUSS}` : 'Sem código TUSS'}
            </p>
          </div>
        ),
      },
      {
        accessorKey: 'sinonimos',
        header: 'Sinônimos',
        enableSorting: false,
        cell: ({ row }) => {
          const sinonimos = row.original.sinonimos || []
          if (!sinonimos.length) {
            return <span className="text-muted-foreground text-sm">—</span>
          }

          return (
            <div className="flex flex-wrap gap-1">
              {sinonimos.slice(0, 3).map((sinonimo, index) => (
                <Badge key={`${row.id}-sinonimo-${index}`} variant="secondary" className="text-xs font-normal">
                  {sinonimo}
                </Badge>
              ))}
              {sinonimos.length > 3 && (
                <Badge variant="secondary" className="text-xs font-normal">
                  +{sinonimos.length - 3}
                </Badge>
              )}
            </div>
          )
        },
      },
      {
        accessorKey: 'precoNormal',
        header: () => <span className="whitespace-nowrap">Preço Normal</span>,
        cell: ({ row }) => (
          <span className="font-medium">{formatCurrency(Number(row.original.precoNormal ?? 0))}</span>
        ),
      },
      {
        accessorKey: 'ativo',
        header: 'Status',
        cell: ({ row }) =>
          row.original.ativo ? (
            <Badge variant="default" className="bg-green-100 text-green-700 hover:bg-green-100">
              Ativo
            </Badge>
          ) : (
            <Badge variant="secondary" className="bg-red-100 text-red-700 hover:bg-red-100">
              Inativo
            </Badge>
          ),
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Ações do exame">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(row.original)}>
                <Eye className="mr-2 h-4 w-4" />
                Visualizar
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(row.original)}>
                <Pencil className="mr-2 h-4 w-4" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onDelete(row.original)} className="text-red-600 focus:text-red-600">
                <Trash2 className="mr-2 h-4 w-4" />
                Excluir
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [onDelete, onEdit, onView]
  )

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Input
          placeholder="Buscar exame..."
          value={globalFilter ?? ''}
          onChange={(event) => setGlobalFilter(event.target.value)}
          className="w-full md:max-w-sm"
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="py-10 text-center text-sm text-muted-foreground">
                  Nenhum exame encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {table.getFilteredRowModel().rows.length}{' '}
          {table.getFilteredRowModel().rows.length === 1 ? 'exame' : 'exames'}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            aria-label="Página anterior"
          >
            Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            aria-label="Próxima página"
          >
            Próximo
          </Button>
        </div>
      </div>
    </div>
  )
}
