'use client'

import { ChangeEvent } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { OrcamentoFilters } from '@/hooks/use-orcamentos'
import type { OrcamentoStatus } from '@prisma/client'

const STATUS_OPTIONS: { label: string; value: OrcamentoStatus | 'all' }[] = [
  { label: 'Todos', value: 'all' },
  { label: 'Enviados', value: 'ENVIADO' },
  { label: 'Visualizados', value: 'VISUALIZADO' },
  { label: 'Agendados', value: 'AGENDADO' },
  { label: 'Perdidos', value: 'PERDIDO' },
]

interface FiltersBarProps {
  filters: OrcamentoFilters
  onFiltersChange: (filters: OrcamentoFilters) => void
}

export function FiltersBar({ filters, onFiltersChange }: FiltersBarProps) {
  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    onFiltersChange({ ...filters, [name]: value, page: 1 })
  }

  const handleStatus = (value: OrcamentoStatus | 'all') => {
    onFiltersChange({ ...filters, status: value, page: 1 })
  }

  const handleClear = () => {
    onFiltersChange({
      page: 1,
      limit: filters.limit,
      status: 'all',
      search: '',
      startDate: undefined,
      endDate: undefined,
    })
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 md:flex-row md:items-end md:justify-between">
      <div className="grid flex-1 gap-3 md:grid-cols-4">
        <div className="md:col-span-2">
          <label htmlFor="search" className="block text-xs font-semibold uppercase text-muted-foreground">
            Buscar
          </label>
          <Input
            id="search"
            name="search"
            placeholder="Nome do cliente ou telefone"
            value={filters.search ?? ''}
            onChange={handleInput}
          />
        </div>
        <div>
          <label htmlFor="startDate" className="block text-xs font-semibold uppercase text-muted-foreground">
            De
          </label>
          <Input
            id="startDate"
            type="date"
            name="startDate"
            value={filters.startDate ?? ''}
            onChange={handleInput}
          />
        </div>
        <div>
          <label htmlFor="endDate" className="block text-xs font-semibold uppercase text-muted-foreground">
            Até
          </label>
          <Input id="endDate" type="date" name="endDate" value={filters.endDate ?? ''} onChange={handleInput} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Select value={filters.status ?? 'all'} onValueChange={handleStatus}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={handleClear}>
          Limpar filtros
        </Button>
      </div>
    </div>
  )
}
