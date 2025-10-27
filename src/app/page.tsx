import Link from 'next/link'

import { Button } from '@/components/ui/button'

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-white p-4">
      <div className="max-w-2xl space-y-6 text-center">
        <h1 className="text-5xl font-bold text-gray-900">LabBot</h1>
        <p className="text-xl text-gray-600">Orcamentos de exames em 3 minutos com IA</p>
        <div className="flex justify-center gap-4">
          <Button asChild size="lg">
            <Link href="/register">Comecar teste gratis</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/login">Fazer login</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
