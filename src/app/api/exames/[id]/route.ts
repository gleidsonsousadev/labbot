import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { exameSchema } from '@/lib/validations/exame'

interface RouteParams {
  params: {
    id: string
  }
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const session = await auth()

    if (!session?.user?.laboratoryId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const exame = await prisma.exame.findFirst({
      where: {
        id: params.id,
        laboratoryId: session.user.laboratoryId,
      },
    })

    if (!exame) {
      return NextResponse.json({ error: 'Exame não encontrado' }, { status: 404 })
    }

    return NextResponse.json(exame)
  } catch (error) {
    console.error('Error fetching exame:', error)
    return NextResponse.json({ error: 'Erro ao buscar exame' }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const session = await auth()

    if (!session?.user?.laboratoryId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = exameSchema.parse(body)

    const existingExame = await prisma.exame.findFirst({
      where: {
        id: params.id,
        laboratoryId: session.user.laboratoryId,
      },
    })

    if (!existingExame) {
      return NextResponse.json({ error: 'Exame não encontrado' }, { status: 404 })
    }

    const exame = await prisma.exame.update({
      where: { id: params.id },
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
      },
    })

    return NextResponse.json(exame)
  } catch (error: any) {
    console.error('Error updating exame:', error)

    if (error?.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json({ error: 'Erro ao atualizar exame' }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const session = await auth()

    if (!session?.user?.laboratoryId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const existingExame = await prisma.exame.findFirst({
      where: {
        id: params.id,
        laboratoryId: session.user.laboratoryId,
      },
    })

    if (!existingExame) {
      return NextResponse.json({ error: 'Exame não encontrado' }, { status: 404 })
    }

    await prisma.exame.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting exame:', error)
    return NextResponse.json({ error: 'Erro ao excluir exame' }, { status: 500 })
  }
}
