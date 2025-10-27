import { useQuery } from '@tanstack/react-query'

export interface DashboardMetric {
  orcamentosHoje: number
  orcamentosSemana: number
  orcamentosMes: number
  ticketMedio: number
  taxaConversao: number
  topExames: {
    nome: string
    count: number
    valor: number
    position: number
  }[]
  graficoUltimos30Dias: {
    data: string
    orcamentos: number
    valor: number
  }[]
}

export function useDashboard() {
  return useQuery<DashboardMetric>({
    queryKey: ['dashboard-analytics'],
    queryFn: async () => {
      const response = await fetch('/api/analytics/dashboard')
      if (!response.ok) {
        throw new Error('Erro ao carregar métricas do dashboard')
      }
      return response.json()
    },
    staleTime: 1000 * 60 * 5,
  })
}
