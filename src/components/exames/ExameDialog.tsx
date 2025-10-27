"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ExameForm, type ExameFormProps } from './ExameForm'

interface ExameDialogProps
  extends Pick<ExameFormProps, 'defaultValues' | 'onSubmit' | 'isLoading'> {
  triggerLabel?: string
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
}

export function ExameDialog({
  triggerLabel,
  open,
  onOpenChange,
  title,
  description = 'Preencha as informações do exame para disponibilizá-lo no catálogo.',
  ...formProps
}: ExameDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {triggerLabel ? (
        <DialogTrigger asChild>
          <Button>{triggerLabel}</Button>
        </DialogTrigger>
      ) : null}
      <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader className="space-y-2">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <ExameForm {...formProps} />
      </DialogContent>
    </Dialog>
  )
}
