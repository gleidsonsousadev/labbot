'use client'

import { useEffect, useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from '@/hooks/use-toast'

export default function WhatsAppSettingsPage() {
  const [apiKey, setApiKey] = useState('')
  const [copied, setCopied] = useState(false)
  const [origin, setOrigin] = useState('')
  const [phone, setPhone] = useState('')
  const [apiUrl, setApiUrl] = useState('')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin)
    }
  }, [])

  const webhookUrl = useMemo(() => {
    if (!origin) return ''
    return `${origin}/api/webhooks/whatsapp`
  }, [origin])

  const handleGenerateApiKey = async () => {
    try {
      const response = await fetch('/api/v1/auth/generate-key', {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error()
      }

      const data = (await response.json()) as { apiKey: string }
      setApiKey(data.apiKey)
      toast.success('API Key gerada com sucesso')
    } catch (error) {
      console.error(error)
      toast.error('Erro ao gerar API Key')
    }
  }

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toast.success('Copiado')
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error(error)
      toast.error('Falha ao copiar texto')
    }
  }

  const handleSaveSettings = () => {
    toast.success('Configuracoes salvas (mock)')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Configuracao WhatsApp</h1>
        <p className="text-muted-foreground">Gere sua API Key e conecte o Evolution API ao LabBot.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>API Key para n8n</CardTitle>
          <CardDescription>Utilize esta chave para autenticar requisicoes do n8n no LabBot.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {apiKey ? (
            <div className="space-y-2">
              <Label>Sua API Key</Label>
              <div className="flex gap-2">
                <Input value={apiKey} readOnly className="font-mono text-sm" />
                <Button variant="outline" size="icon" onClick={() => handleCopy(apiKey)}>
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-xs text-amber-600">
                Atenção: guarde esta chave em local seguro. Ela nao sera exibida novamente.
              </p>
            </div>
          ) : (
            <Button onClick={handleGenerateApiKey}>Gerar API Key</Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Webhook Evolution API</CardTitle>
          <CardDescription>Configure esta URL no Evolution API para receber mensagens do WhatsApp.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>URL do Webhook</Label>
            <div className="flex gap-2">
              <Input value={webhookUrl} readOnly className="font-mono text-sm" />
              <Button variant="outline" size="icon" onClick={() => handleCopy(webhookUrl)} disabled={!webhookUrl}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="rounded-lg bg-muted p-4 text-sm leading-relaxed text-muted-foreground">
            <p className="font-semibold">Como configurar:</p>
            <ol className="list-inside list-decimal space-y-1">
              <li>Acesse o painel do Evolution API.</li>
              <li>Abra a pagina de configuracoes de webhooks.</li>
              <li>Informe a URL acima e ative o evento <strong>messages.upsert</strong>.</li>
            </ol>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Conexao WhatsApp</CardTitle>
          <CardDescription>Dados utilizados pelo LabBot para enviar mensagens.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="phone">Numero do WhatsApp</Label>
            <Input
              id="phone"
              placeholder="5562999999999"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="api-url">URL da Evolution API</Label>
            <Input
              id="api-url"
              placeholder="https://evolution-api.com"
              value={apiUrl}
              onChange={(event) => setApiUrl(event.target.value)}
            />
          </div>

          <Button onClick={handleSaveSettings}>Salvar configuracoes</Button>
        </CardContent>
      </Card>
    </div>
  )
}
