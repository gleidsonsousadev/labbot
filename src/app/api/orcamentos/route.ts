import { NextResponse } from 'next/server'
import { OrcamentoStatus } from '@prisma/client'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

function parseBoolean(value: string | null) {
  if (value === null || value === undefined || value === '') return null
  return value === 'true'
}

export async function GET(request: Request) {
  try {
    const session = await auth()

    if (!session?.user?.laboratoryId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = Math.max(parseInt(searchParams.get('page') ?? '1', 10), 1)
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') ?? '10', 10), 1), 50)
    const status = searchParams.get('status') as OrcamentoStatus | null
    const busca = searchParams.get('search')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    const where: any = {
      laboratoryId: session.user.laboratoryId,
    }

    if (status && Object.values(OrcamentoStatus).includes(status)) {
      where.status = status
    }

    if (busca) {
      where.OR = [
        { nomeCliente: { contains: busca, mode: 'insensitive' } },
        { telefoneCliente: { contains: busca, mode: 'insensitive' } },
      ]
    }

    if (startDate || endDate) {
      where.createdAt = {}
      if (startDate) {
        where.createdAt.gte = new Date(startDate)
      }
      if (endDate) {
        const end = new Date(endDate)
        end.setHours(23, 59, 59, 999)
        where.createdAt.lte = end
      }
    }

    const [total, orcamentos] = await Promise.all([
      prisma.orcamento.count({
        where,
      }),
      prisma.orcamento.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: {
          items: {
            include: {
              exame: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ])

    return NextResponse.json({
      data: orcamentos,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching orçamentos:', error)
    return NextResponse.json({ error: 'Erro ao buscar orçamentos' }, { status: 500 })
  }
}
