import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-white p-4">
      <div className="text-center space-y-6 max-w-2xl">
        <h1 className="text-5xl font-bold text-gray-900">
          ⚡ LabBot
        </h1>
        <p className="text-xl text-gray-600">
          Orçamentos de Exames em 3 Minutos com IA
        </p>
        <div className="flex gap-4 justify-center">
          <Button asChild size="lg">
            <Link href="/register">Começar Teste Grátis</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/login">Fazer Login</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
