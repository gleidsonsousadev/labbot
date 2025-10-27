'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { exameSchema, type ExameInput } from '@/lib/validations/exame'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'

export interface ExameFormProps {
  defaultValues?: Partial<ExameInput>
  onSubmit: (data: ExameInput) => Promise<void> | void
  isLoading?: boolean
}

export function ExameForm({ defaultValues, onSubmit, isLoading }: ExameFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<ExameInput>({
    resolver: zodResolver(exameSchema),
    defaultValues: {
      nome: '',
      sinonimos: '',
      codigoTUSS: '',
      precoNormal: '',
      precoUrgente: '',
      precoConvenio: '',
      preparo: '',
      tempoResultado: '',
      ativo: true,
      ...defaultValues,
    },
  })

  useEffect(() => {
    if (defaultValues) {
      reset({
        nome: defaultValues.nome ?? '',
        sinonimos: defaultValues.sinonimos ?? '',
        codigoTUSS: defaultValues.codigoTUSS ?? '',
        precoNormal: defaultValues.precoNormal ?? '',
        precoUrgente: defaultValues.precoUrgente ?? '',
        precoConvenio: defaultValues.precoConvenio ?? '',
        preparo: defaultValues.preparo ?? '',
        tempoResultado: defaultValues.tempoResultado ?? '',
        ativo: defaultValues.ativo ?? true,
      })
    }
  }, [defaultValues, reset])

  const ativo = watch('ativo')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Informações Básicas</h3>

        <div className="space-y-2">
          <Label htmlFor="nome">
            Nome do Exame <span className="text-red-500">*</span>
          </Label>
          <Input
            id="nome"
            placeholder="Ex: Hemograma Completo"
            {...register('nome')}
            disabled={isLoading}
          />
          {errors.nome && <p className="text-sm text-red-500">{errors.nome.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="sinonimos">Sinônimos (separados por vírgula)</Label>
          <Input
            id="sinonimos"
            placeholder="hemograma, hemo, CBC"
            {...register('sinonimos')}
            disabled={isLoading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="codigoTUSS">Código TUSS</Label>
          <Input id="codigoTUSS" placeholder="40304.04" {...register('codigoTUSS')} disabled={isLoading} />
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <h3 className="text-lg font-medium">Preços</h3>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="precoNormal">
              Preço Normal <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-2.5 text-sm text-muted-foreground">R$</span>
              <Input
                id="precoNormal"
                placeholder="0,00"
                className="pl-9"
                {...register('precoNormal')}
                disabled={isLoading}
              />
            </div>
            {errors.precoNormal && (
              <p className="text-sm text-red-500">{errors.precoNormal.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="precoUrgente">Preço Urgente</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-2.5 text-sm text-muted-foreground">R$</span>
              <Input
                id="precoUrgente"
                placeholder="0,00"
                className="pl-9"
                {...register('precoUrgente')}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="precoConvenio">Preço Convênio</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-2.5 text-sm text-muted-foreground">R$</span>
              <Input
                id="precoConvenio"
                placeholder="0,00"
                className="pl-9"
                {...register('precoConvenio')}
                disabled={isLoading}
              />
            </div>
          </div>
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <h3 className="text-lg font-medium">Informações adicionais</h3>

        <div className="space-y-2">
          <Label htmlFor="preparo">Preparo necessário</Label>
          <Textarea
            id="preparo"
            placeholder="Ex: Jejum de 8 horas ou conforme orientação médica"
            rows={3}
            {...register('preparo')}
            disabled={isLoading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tempoResultado">Tempo de Resultado</Label>
          <Input
            id="tempoResultado"
            placeholder="Ex: 24 horas"
            {...register('tempoResultado')}
            disabled={isLoading}
          />
        </div>

        <div className="flex items-center justify-between rounded-lg border border-dashed p-4">
          <div className="space-y-0.5">
            <Label htmlFor="ativo">Exame ativo</Label>
            <p className="text-sm text-muted-foreground">
              Exames inativos não serão sugeridos na criação de orçamentos.
            </p>
          </div>
          <Switch
            id="ativo"
            checked={ativo}
            onCheckedChange={(checked) => setValue('ativo', checked)}
            disabled={isLoading}
            aria-label="Alternar status do exame"
          />
        </div>
      </div>

      <Separator />

      <div className="flex justify-end gap-3">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Salvando...' : 'Salvar'}
        </Button>
      </div>
    </form>
  )
}
