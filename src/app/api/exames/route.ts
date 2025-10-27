import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { exameSchema } from '@/lib/validations/exame'

export async function GET(request: Request) {
  try {
    const session = await auth()

    if (!session?.user?.laboratoryId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const ativo = searchParams.get('ativo')

    const where: Record<string, unknown> = {
      laboratoryId: session.user.laboratoryId,
    }

    const orFilters = []
    if (search) {
      orFilters.push(
        { nome: { contains: search, mode: 'insensitive' } },
        { codigoTUSS: { contains: search, mode: 'insensitive' } }
      )

      // tentativa de buscar por sinônimos exatos
      orFilters.push({ sinonimos: { has: search } })
    }

    if (orFilters.length > 0) {
      where.OR = orFilters
    }

    if (ativo !== null && ativo !== '') {
      where.ativo = ativo === 'true'
    }

    const exames = await prisma.exame.findMany({
      where,
      orderBy: { nome: 'asc' },
    })

    return NextResponse.json(exames)
  } catch (error) {
    console.error('Error fetching exames:', error)
    return NextResponse.json({ error: 'Erro ao buscar exames' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()

    if (!session?.user?.laboratoryId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    console.log('Create exame payload', body)
    const validatedData = exameSchema.parse(body)

    const exame = await prisma.exame.create({
      data: {
        nome: validatedData.nome,
        sinonimos: validatedData.sinonimos,
        codigoTUSS: validatedData.codigoTUSS ?? null,
        precoNormal: validatedData.precoNormal,
        precoUrgente: validatedData.precoUrgente,
        precoConvenio: validatedData.precoConvenio,
        preparo: validatedData.preparo ?? null,
        tempoResultado: validatedData.tempoResultado ?? null,
        ativo: validatedData.ativo,
        laboratoryId: session.user.laboratoryId,
      },
    })

    return NextResponse.json(exame, { status: 201 })
  } catch (error: any) {
    console.error('Error creating exame:', error)

    if (error?.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json({ error: 'Erro ao criar exame' }, { status: 500 })
  }
}
