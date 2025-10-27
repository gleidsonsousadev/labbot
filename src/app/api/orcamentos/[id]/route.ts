import { NextResponse } from 'next/server'
import { OrcamentoStatus } from '@prisma/client'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface RouteParams {
  params: { id: string }
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const session = await auth()

    if (!session?.user?.laboratoryId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const orcamento = await prisma.orcamento.findFirst({
      where: {
        id: params.id,
        laboratoryId: session.user.laboratoryId,
      },
      include: {
        items: {
          include: {
            exame: true,
          },
        },
      },
    })

    if (!orcamento) {
      return NextResponse.json({ error: 'Orçamento não encontrado' }, { status: 404 })
    }

    return NextResponse.json(orcamento)
  } catch (error) {
    console.error('Error fetching orçamento:', error)
    return NextResponse.json({ error: 'Erro ao carregar orçamento' }, { status: 500 })
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const session = await auth()

    if (!session?.user?.laboratoryId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await request.json()
    const { status } = body as { status?: OrcamentoStatus }

    if (!status || !Object.values(OrcamentoStatus).includes(status)) {
      return NextResponse.json({ error: 'Status inválido' }, { status: 400 })
    }

    const orcamento = await prisma.orcamento.findFirst({
      where: {
        id: params.id,
        laboratoryId: session.user.laboratoryId,
      },
    })

    if (!orcamento) {
      return NextResponse.json({ error: 'Orçamento não encontrado' }, { status: 404 })
    }

    const updated = await prisma.orcamento.update({
      where: { id: params.id },
      data: {
        status,
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error updating orçamento:', error)
    return NextResponse.json({ error: 'Erro ao atualizar orçamento' }, { status: 500 })
  }
}
