'use client'

import { useMemo } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Eye } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Orcamento, OrcamentoListResponse } from '@/hooks/use-orcamentos'
import type { OrcamentoStatus } from '@prisma/client'
import { formatCurrency } from '@/lib/utils'

const STATUS_STYLES: Record<OrcamentoStatus, string> = {
  ENVIADO: 'bg-blue-100 text-blue-700',
  VISUALIZADO: 'bg-yellow-100 text-yellow-700',
  AGENDADO: 'bg-green-100 text-green-700',
  PERDIDO: 'bg-red-100 text-red-700',
}

interface OrcamentosTableProps {
  response?: OrcamentoListResponse
  isLoading?: boolean
  onView: (orcamento: Orcamento) => void
  onPageChange: (page: number) => void
}

export function OrcamentosTable({ response, isLoading, onView, onPageChange }: OrcamentosTableProps) {
  const rows = response?.data ?? []
  const meta = response?.meta

  const totalPages = meta?.totalPages ?? 1
  const currentPage = meta?.page ?? 1

  const loadingRows = useMemo(
    () =>
      Array.from({ length: 5 }).map((_, index) => (
        <TableRow key={index}>
          {Array.from({ length: 6 }).map((__, colIndex) => (
            <TableCell key={colIndex}>
              <div className="h-5 w-full animate-pulse rounded bg-muted" />
            </TableCell>
          ))}
        </TableRow>
      )),
    []
  )

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Valor final</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? loadingRows
              : rows.map((orcamento) => (
                  <TableRow key={orcamento.id}>
                    <TableCell className="whitespace-nowrap">
                      {format(new Date(orcamento.createdAt), "dd 'de' MMM", { locale: ptBR })}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{orcamento.nomeCliente || 'Cliente não informado'}</div>
                      <div className="text-xs text-muted-foreground">#{orcamento.id.slice(-8)}</div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {orcamento.telefoneCliente}
                    </TableCell>
                    <TableCell>
                      <Badge className={STATUS_STYLES[orcamento.status]}>{orcamento.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(Number(orcamento.valorFinal ?? 0))}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onView(orcamento)}
                        aria-label="Ver detalhes do orçamento"
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        Detalhes
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
            {!isLoading && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                  Nenhum orçamento encontrado para os filtros aplicados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <div>
          Mostrando {(meta?.limit ?? 0) * (currentPage - 1) + 1}-
          {Math.min((meta?.limit ?? 0) * currentPage, meta?.total ?? 0)} de {meta?.total ?? 0} registros
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
            disabled={currentPage <= 1}
          >
            Anterior
          </Button>
          <span>
            Página {currentPage} de {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
            disabled={currentPage >= totalPages}
          >
            Próxima
          </Button>
        </div>
      </div>
    </div>
  )
}
