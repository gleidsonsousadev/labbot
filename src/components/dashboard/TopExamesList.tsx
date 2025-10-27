"use client"

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface TopExam {
  nome: string
  count: number
  valor: number
  position: number
}

interface TopExamesListProps {
  data: TopExam[]
  isLoading?: boolean
}

export function TopExamesList({ data, isLoading }: TopExamesListProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">Top exames solicitados</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-muted animate-pulse" />
                <div className="h-4 flex-1 rounded bg-muted animate-pulse" />
              </div>
            ))}
          </div>
        ) : data.length ? (
          <ul className="space-y-3">
            {data.map((exam) => (
              <li
                key={exam.position}
                className="flex items-center justify-between rounded-lg border bg-muted/40 p-3"
              >
                <div className="flex flex-1 items-center gap-3">
                  <Badge
                    variant="default"
                    className={cn(
                      'h-8 w-8 rounded-full text-sm font-bold',
                      exam.position === 1 && 'bg-primary text-primary-foreground',
                      exam.position === 2 && 'bg-muted text-foreground',
                      exam.position === 3 && 'bg-muted text-foreground'
                    )}
                  >
                    #{exam.position}
                  </Badge>
                  <div className="space-y-1">
                    <p className="font-medium leading-none">{exam.nome}</p>
                    <p className="text-xs text-muted-foreground">
                      {exam.count} {exam.count === 1 ? 'solicitação' : 'solicitações'}
                    </p>
                  </div>
                </div>
                <p className="text-sm font-semibold text-muted-foreground">R$ {exam.valor.toFixed(2)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Ainda não há dados suficientes.</p>
        )}
      </CardContent>
    </Card>
  )
}
