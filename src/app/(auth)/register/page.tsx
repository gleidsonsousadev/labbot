import { RegisterForm } from '@/components/auth/RegisterForm'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function RegisterPage() {
  return (
    <Card className="w-full">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 text-4xl">🚀</div>
        <CardTitle className="text-2xl">Comece gratuitamente</CardTitle>
        <CardDescription>
          Teste grátis por 7 dias. Sem cartão de crédito.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <RegisterForm />
      </CardContent>
    </Card>
  )
}