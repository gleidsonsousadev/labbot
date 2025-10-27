export interface DashboardMetrics {
  orcamentosHoje: number;
  orcamentosSemana: number;
  orcamentosMes: number;
  ticketMedio: number;
  taxaConversao: number;
}

export interface ExameDetectado {
  nome: string;
  confianca: 'alta' | 'media' | 'baixa';
  encontrado: boolean;
  exameId?: string;
}

export interface OrcamentoCalculado {
  exames: {
    nome: string;
    preco: number;
    preparo?: string;
  }[];
  subtotal: number;
  desconto: number;
  total: number;
}

import { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      laboratoryId?: string
      plan?: string
    } & DefaultSession['user']
  }

  interface User {
    laboratoryId?: string
    plan?: string
  }
}
