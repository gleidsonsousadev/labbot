import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Configuracoes</h1>
        <p className="text-muted-foreground">Gerencie integracoes, preferencias e seguranca da sua conta.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>WhatsApp e Automacao</CardTitle>
            <CardDescription>Conecte o Evolution API e gere a API Key para o n8n.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/settings/whatsapp">Configurar WhatsApp</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Perfil do Laboratorio</CardTitle>
            <CardDescription>Atualize informacoes cadastrais, logotipo e contatos.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" disabled>
              Em breve
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
