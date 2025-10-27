'use client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import type { Orcamento, OrcamentoStatus } from '@prisma/client'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { formatCurrency } from '@/lib/utils'

const STATUS_LABELS: Record<OrcamentoStatus, string> = {
  ENVIADO: 'Enviado',
  VISUALIZADO: 'Visualizado',
  AGENDADO: 'Agendado',
  PERDIDO: 'Perdido',
}

const STATUS_BADGE: Record<OrcamentoStatus, string> = {
  ENVIADO: 'bg-blue-100 text-blue-700',
  VISUALIZADO: 'bg-yellow-100 text-yellow-700',
  AGENDADO: 'bg-green-100 text-green-700',
  PERDIDO: 'bg-red-100 text-red-700',
}

interface OrcamentoDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  orcamento?: Orcamento
  onUpdateStatus: (status: OrcamentoStatus) => void
  isUpdatingStatus?: boolean
}

const NEXT_STATUS: Record<OrcamentoStatus, OrcamentoStatus | null> = {
  ENVIADO: 'VISUALIZADO',
  VISUALIZADO: 'AGENDADO',
  AGENDADO: null,
  PERDIDO: null,
}

export function OrcamentoDialog({
  open,
  onOpenChange,
  orcamento,
  onUpdateStatus,
  isUpdatingStatus,
}: OrcamentoDialogProps) {
  const nextStatus = orcamento ? NEXT_STATUS[orcamento.status] : null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Detalhes do orçamento</DialogTitle>
          <DialogDescription>
            Acompanhe o histórico e as informações completas deste orçamento para oferecer o melhor atendimento.
          </DialogDescription>
        </DialogHeader>

        {orcamento ? (
          <div className="space-y-6 text-sm">
            <div className="flex flex-wrap items-center gap-3">
              <Badge className={STATUS_BADGE[orcamento.status]}>{STATUS_LABELS[orcamento.status]}</Badge>
              <span className="text-muted-foreground">
                Criado em {format(new Date(orcamento.createdAt), "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })}
              </span>
            </div>

            <div className="rounded-lg border bg-muted/30 p-4">
              <h3 className="text-sm font-semibold uppercase text-muted-foreground">Cliente</h3>
              <div className="mt-2 space-y-1 text-base">
                <p className="font-medium">{orcamento.nomeCliente || 'Cliente não informado'}</p>
                <p className="text-muted-foreground">{orcamento.telefoneCliente}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold uppercase text-muted-foreground">Itens solicitados</h3>
              <div className="rounded-lg border">
                <div className="grid grid-cols-12 gap-2 border-b bg-muted/30 px-4 py-2 text-xs font-semibold uppercase text-muted-foreground">
                  <span className="col-span-6">Exame</span>
                  <span className="col-span-2 text-center">Qtd</span>
                  <span className="col-span-2 text-right">Valor unit.</span>
                  <span className="col-span-2 text-right">Subtotal</span>
                </div>
                <div className="divide-y">
                  {orcamento.items.map((item) => (
                    <div key={item.id} className="grid grid-cols-12 gap-2 px-4 py-2 text-sm">
                      <span className="col-span-6 font-medium">{item.exame?.nome ?? 'Exame removido'}</span>
                      <span className="col-span-2 text-center">{item.quantidade}</span>
                      <span className="col-span-2 text-right">{formatCurrency(Number(item.precoUnitario ?? 0))}</span>
                      <span className="col-span-2 text-right font-medium">
                        {formatCurrency(Number(item.precoTotal ?? 0))}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-lg border bg-muted/30 p-4">
              <h3 className="text-sm font-semibold uppercase text-muted-foreground">Resumo financeiro</h3>
              <div className="mt-2 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(Number(orcamento.valorTotal ?? 0))}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Desconto aplicado</span>
                  <span>-{formatCurrency(Number(orcamento.descontoAplicado ?? 0))}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-base font-semibold">
                  <span>Total final</span>
                  <span>{formatCurrency(Number(orcamento.valorFinal ?? 0))}</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Selecione um orçamento para visualizar os detalhes.</p>
        )}

        <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-between">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
          {orcamento && nextStatus && (
            <Button variant="default" disabled={isUpdatingStatus} onClick={() => onUpdateStatus(nextStatus)}>
              Avançar para {STATUS_LABELS[nextStatus]}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
