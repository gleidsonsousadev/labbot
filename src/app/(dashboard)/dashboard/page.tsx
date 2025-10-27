'use client'

import { Activity, BadgePercent, CalendarDays, ClipboardCheck, DollarSign } from 'lucide-react'
import { MetricCard } from '@/components/dashboard/MetricCard'
import { ChartOrcamentos } from '@/components/dashboard/ChartOrcamentos'
import { TopExamesList } from '@/components/dashboard/TopExamesList'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useDashboard } from '@/hooks/use-dashboard'
import { formatCurrency } from '@/lib/utils'

export default function DashboardPage() {
  const dashboardQuery = useDashboard()

  const metrics = dashboardQuery.data
  const isLoading = dashboardQuery.isLoading

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Visão geral</h1>
          <p className="text-muted-foreground">Acompanhe o desempenho do laboratório em tempo real.</p>
        </div>
        <Badge variant="outline">Atualiza automaticamente a cada 5 minutos</Badge>
      </section>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Orçamentos de hoje"
          value={metrics ? metrics.orcamentosHoje : '—'}
          description="Solicitações recebidas nas últimas 24h"
          icon={ClipboardCheck}
          trendDirection={metrics?.orcamentosSemana && metrics?.orcamentosSemana > metrics?.orcamentosHoje ? 'down' : 'up'}
          trendValue={metrics ? metrics.orcamentosSemana - metrics.orcamentosHoje : null}
          isLoading={isLoading}
        />
        <MetricCard
          title="Ticket médio"
          value={metrics ? formatCurrency(metrics.ticketMedio) : '—'}
          description="Valor médio por orçamento"
          icon={DollarSign}
          variant="success"
          isLoading={isLoading}
        />
        <MetricCard
          title="Taxa de conversão"
          value={metrics ? `${metrics.taxaConversao.toFixed(1)}%` : '—'}
          description="Agendados / total enviados"
          icon={BadgePercent}
          trendDirection={metrics && metrics.taxaConversao >= 0 ? 'up' : 'down'}
          trendValue={metrics ? metrics.taxaConversao : null}
          isLoading={isLoading}
        />
        <MetricCard
          title="Orçamentos no mês"
          value={metrics ? metrics.orcamentosMes : '—'}
          description={metrics ? `${metrics.orcamentosSemana} nos últimos 7 dias` : undefined}
          icon={CalendarDays}
          isLoading={isLoading}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartOrcamentos data={metrics?.graficoUltimos30Dias ?? []} isLoading={isLoading} />
        </div>
        <TopExamesList data={metrics?.topExames ?? []} isLoading={isLoading} />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Activity className="h-5 w-5 text-primary" /> Status geral dos orçamentos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Este módulo será expandido na próxima etapa para detalhar o funil de atendimento.
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
