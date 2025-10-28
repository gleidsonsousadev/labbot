'use client'

import { useEffect, useMemo, useState } from 'react'
import { Check, Copy, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'

interface WhatsappSettingsResponse {
  apiKey: string
  whatsappNumber: string
  providerUrl: string
  whatsappActive: boolean
}

export default function WhatsAppSettingsPage() {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [copiedValue, setCopiedValue] = useState<string | null>(null)

  const [origin, setOrigin] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [phone, setPhone] = useState('')
  const [providerUrl, setProviderUrl] = useState('')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin)
    }
  }, [])

  useEffect(() => {
    const loadSettings = async () => {
      try {
        setIsLoading(true)
        const response = await fetch('/api/settings/whatsapp')
        if (!response.ok) {
          throw new Error('Falha ao buscar configuracoes')
        }

        const data = (await response.json()) as WhatsappSettingsResponse
        setApiKey(data.apiKey ?? '')
        setPhone(data.whatsappNumber ?? '')
        setProviderUrl(data.providerUrl ?? '')
      } catch (error) {
        console.error(error)
        toast({
          title: 'Erro ao carregar configuracoes',
          description: 'Tente novamente em instantes.',
          variant: 'destructive',
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadSettings()
  }, [toast])

  const webhookUrl = useMemo(() => {
    if (!origin) return ''
    if (!apiKey) return `${origin}/api/webhooks/whatsapp`
    return `${origin}/api/webhooks/whatsapp?key=${apiKey}`
  }, [origin, apiKey])

  const handleGenerateApiKey = async () => {
    try {
      setIsGenerating(true)
      const response = await fetch('/api/v1/auth/generate-key', { method: 'POST' })

      if (!response.ok) {
        throw new Error('Falha ao gerar API Key')
      }

      const data = (await response.json()) as { apiKey: string }
      setApiKey(data.apiKey)

      toast({
        title: 'Nova API Key gerada',
        description: 'Atualize o n8n com a nova chave.',
      })
    } catch (error) {
      console.error(error)
      toast({
        title: 'Erro ao gerar API Key',
        description: 'Verifique sua sessao e tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedValue(value)
      toast({
        title: 'Copiado para a area de transferencia',
      })
      setTimeout(() => setCopiedValue(null), 2000)
    } catch (error) {
      console.error(error)
      toast({
        title: 'Falha ao copiar',
        description: 'Copie manualmente o valor desejado.',
        variant: 'destructive',
      })
    }
  }

  const handleSaveSettings = async () => {
    try {
      setIsSaving(true)
      const response = await fetch('/api/settings/whatsapp', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          whatsappNumber: phone,
          providerUrl,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        throw new Error(errorData?.error ?? 'Falha ao salvar configuracoes')
      }

      const data = (await response.json()) as WhatsappSettingsResponse
      setPhone(data.whatsappNumber ?? '')
      setProviderUrl(data.providerUrl ?? '')

      toast({
        title: 'Configuracoes salvas',
        description: 'Integracao com Evolution atualizada.',
      })
    } catch (error) {
      console.error(error)
      toast({
        title: 'Erro ao salvar configuracoes',
        description: error instanceof Error ? error.message : 'Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const disableInputs = isLoading || isSaving

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Configuracao WhatsApp</h1>
        <p className="text-muted-foreground">
          Gere sua chave de API, configure o webhook e conecte o Evolution API ao LabBot.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle>API Key para n8n</CardTitle>
            <CardDescription>Utilize esta chave para autenticar requisicoes do n8n no LabBot.</CardDescription>
          </div>
          <Button onClick={handleGenerateApiKey} disabled={isGenerating}>
            {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />}
            Gerar nova API Key
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label>Chave atual</Label>
          <div className="flex gap-2">
            <Input
              value={apiKey}
              readOnly
              placeholder={isLoading ? 'Carregando...' : 'Gere sua chave para exibir aqui'}
              className="font-mono text-sm"
            />
            <Button
              variant="outline"
              size="icon"
              disabled={!apiKey}
              onClick={() => handleCopy(apiKey)}
              aria-label="Copiar API Key"
            >
              {copiedValue === apiKey ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
          <p className="text-xs text-amber-600">
            Compartilhe esta chave apenas com o seu agente n8n. Gere uma nova chave se suspeitar de uso indevido.
          </p>
        </CardContent>
      </Card>

  <Card>
        <CardHeader>
          <CardTitle>Webhook Evolution API</CardTitle>
          <CardDescription>URL que deve ser configurada no Evolution API para receber mensagens.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>URL do Webhook</Label>
            <div className="flex gap-2">
              <Input value={webhookUrl} readOnly className="font-mono text-sm" />
              <Button
                variant="outline"
                size="icon"
                disabled={!webhookUrl}
                onClick={() => handleCopy(webhookUrl)}
                aria-label="Copiar URL do webhook"
              >
                {copiedValue === webhookUrl ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="rounded-lg bg-muted p-4 text-sm leading-relaxed text-muted-foreground">
            <p className="font-semibold mb-2">Passos recomendados:</p>
            <ol className="list-inside list-decimal space-y-1">
              <li>Copie a URL acima e adicione como webhook no Evolution API.</li>
              <li>Informe o metodo <strong>POST</strong> e ative o evento <strong>messages.upsert</strong>.</li>
              <li>
                Certifique-se de enviar o parametro <code>?key={apiKey || 'SUA_API_KEY'}</code> ou o header
                <code>Authorization: Bearer {apiKey || 'SUA_API_KEY'}</code>.
              </li>
            </ol>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Conexao WhatsApp</CardTitle>
          <CardDescription>Informacoes utilizadas pelo LabBot para enviar mensagens via Evolution API.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="phone">Numero do WhatsApp</Label>
            <Input
              id="phone"
              placeholder="5562999999999"
              value={phone}
              disabled={disableInputs}
              onChange={(event) => setPhone(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="provider-url">URL da Evolution API</Label>
            <Input
              id="provider-url"
              placeholder="https://evolution-api.com"
              value={providerUrl}
              disabled={disableInputs}
              onChange={(event) => setProviderUrl(event.target.value)}
            />
          </div>

          <Button onClick={handleSaveSettings} disabled={disableInputs}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />}
            Salvar configuracoes
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
