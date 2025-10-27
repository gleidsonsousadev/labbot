"use client"

import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface ChartOrcamentosProps {
  data: {
    data: string
    orcamentos: number
    valor: number
  }[]
  isLoading?: boolean
}

function CustomTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null

  const orcamentos = payload.find((item) => item.dataKey === 'orcamentos')?.value ?? 0
  const valor = payload.find((item) => item.dataKey === 'valor')?.value ?? 0

  return (
    <div className="rounded-lg border bg-background p-3 text-sm shadow-sm">
      <p className="font-medium">{label}</p>
      <p className="mt-1 text-muted-foreground">Orçamentos: {orcamentos}</p>
      <p className="text-muted-foreground">Valor: R$ {Number(valor).toFixed(2)}</p>
    </div>
  )
}

export function ChartOrcamentos({ data, isLoading }: ChartOrcamentosProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="space-y-1">
          <CardTitle className="text-lg font-semibold">Fluxo de orçamentos (últimos 30 dias)</CardTitle>
          <p className="text-sm text-muted-foreground">Visualize a evolução diária dos orçamentos enviados.</p>
        </div>
        <Badge variant="outline">{data.length} dias</Badge>
      </CardHeader>
      <CardContent>
        <div className="h-[260px]">
          {isLoading ? (
            <div className="h-full w-full animate-pulse rounded-md bg-muted" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <XAxis dataKey="data" hide />
                <YAxis hide />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="orcamentos"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                  name="Orçamentos"
                />
                <Line
                  type="monotone"
                  dataKey="valor"
                  stroke="hsl(var(--chart-2))"
                  strokeWidth={2}
                  dot={false}
                  strokeDasharray="6 6"
                  name="Valor"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className={cn('h-2 w-2 rounded-full bg-primary')} />
            Orçamentos
          </div>
          <div className="flex items-center gap-2">
            <span className={cn('h-2 w-2 rounded-full bg-[hsl(var(--chart-2))]')} />
            Valor gerado
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
