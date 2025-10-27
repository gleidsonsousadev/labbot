"use client"

import { useState } from 'react'
import Papa from 'papaparse'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'

interface ParsedExame {
  nome: string
  precoNormal: number
  sinonimos?: string[]
  codigoTUSS?: string
}

interface ImportExamesDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImport: (rows: ParsedExame[]) => Promise<void> | void
  isLoading?: boolean
}

export function ImportExamesDialog({ open, onOpenChange, onImport, isLoading }: ImportExamesDialogProps) {
  const [parsedRows, setParsedRows] = useState<ParsedExame[]>([])
  const [fileName, setFileName] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const resetState = () => {
    setParsedRows([])
    setFileName(null)
    setError(null)
  }

  const handleSelectFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      resetState()
      return
    }

    setFileName(file.name)
    setError(null)

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows: ParsedExame[] = []
        for (const row of results.data as Record<string, string>[]) {
          if (!row.nome || !row.precoNormal) {
            continue
          }

          const precoNormal = Number(row.precoNormal.toString().replace(',', '.'))
          if (Number.isNaN(precoNormal)) {
            setError('Não foi possível interpretar alguns preços. Verifique o arquivo.')
            return
          }

          rows.push({
            nome: row.nome,
            precoNormal,
            codigoTUSS: row.codigoTUSS || undefined,
            sinonimos: row.sinonimos
              ? row.sinonimos
                  .split(',')
                  .map((value) => value.trim())
                  .filter(Boolean)
              : undefined,
          })
        }

        if (!rows.length) {
          setError('Arquivo não contém exames válidos.')
          return
        }

        setParsedRows(rows)
      },
      error: (parseError) => {
        setError(parseError.message)
      },
    })
  }

  const handleImport = async () => {
    if (!parsedRows.length || isLoading) return
    await onImport(parsedRows)
    if (!isLoading) {
      resetState()
      onOpenChange(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          resetState()
        }
        onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Importar exames via CSV</DialogTitle>
          <DialogDescription>
            Selecione um arquivo CSV contendo as colunas <code>nome</code> e <code>precoNormal</code>. Colunas
            opcionais: <code>sinonimos</code>, <code>codigoTUSS</code>.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="csv-file">Arquivo CSV</Label>
            <Input id="csv-file" type="file" accept=".csv" onChange={handleSelectFile} disabled={isLoading} />
            {fileName && <p className="text-sm text-muted-foreground">Selecionado: {fileName}</p>}
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          {parsedRows.length > 0 && (
            <div className="space-y-2 rounded-md border p-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">
                  Pré-visualização ({parsedRows.length}{' '}
                  {parsedRows.length === 1 ? 'exame detectado' : 'exames detectados'})
                </p>
                <Badge variant="secondary">{parsedRows.length > 5 ? 'mostrando 5 primeiros' : 'lista completa'}</Badge>
              </div>
              <div className="space-y-3">
                {parsedRows.slice(0, 5).map((row, index) => (
                  <div key={index} className="rounded border bg-muted/40 p-3 text-sm">
                    <div className="font-medium">{row.nome}</div>
                    <div className="text-muted-foreground">Preço: R$ {row.precoNormal.toFixed(2)}</div>
                    {row.codigoTUSS && <div className="text-muted-foreground">TUSS: {row.codigoTUSS}</div>}
                    {row.sinonimos && row.sinonimos.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {row.sinonimos.map((sin) => (
                          <Badge key={sin} variant="outline" className="text-xs">
                            {sin}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Cancelar
          </Button>
          <Button onClick={handleImport} disabled={isLoading || parsedRows.length === 0}>
            {isLoading ? 'Importando...' : `Importar ${parsedRows.length} exames`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
