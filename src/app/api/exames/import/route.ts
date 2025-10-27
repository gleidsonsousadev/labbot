import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { importExamesSchema } from '@/lib/validations/exame'

export async function POST(request: Request) {
  try {
    const session = await auth()

    if (!session?.user?.laboratoryId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const payload = await request.json()
    const { exames } = importExamesSchema.parse(payload)

    const created = await prisma.exame.createMany({
      data: exames.map((exame) => ({
        nome: exame.nome,
        sinonimos: exame.sinonimos ?? [],
        codigoTUSS: exame.codigoTUSS ?? null,
        precoNormal: exame.precoNormal,
        precoUrgente: null,
        precoConvenio: null,
        preparo: null,
        tempoResultado: null,
        ativo: true,
        laboratoryId: session.user.laboratoryId,
      })),
      skipDuplicates: true,
    })

    return NextResponse.json({
      success: true,
      count: created.count,
      message: `${created.count} exames importados com sucesso`,
    })
  } catch (error: any) {
    console.error('Error importing exames:', error)

    if (error?.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json({ error: 'Erro ao importar exames' }, { status: 500 })
  }
}
