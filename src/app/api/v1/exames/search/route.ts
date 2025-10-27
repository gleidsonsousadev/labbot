import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { validateApiKey } from '@/lib/api-auth'

export async function GET(req: NextRequest) {
  try {
    const { valid, laboratory } = await validateApiKey(req)

    if (!valid || !laboratory) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const rawQuery = searchParams.get('q')
    const query = rawQuery?.trim()

    if (!query) {
      return NextResponse.json({ exames: [] })
    }

    const lowerQuery = query.toLowerCase()

    const exames = await prisma.exame.findMany({
      where: {
        laboratoryId: laboratory.id,
        ativo: true,
        OR: [
          { nome: { contains: query, mode: 'insensitive' } },
          { codigoTUSS: { contains: query, mode: 'insensitive' } },
          {
            sinonimos: {
              has: lowerQuery,
            },
          },
          {
            sinonimos: {
              has: query,
            },
          },
        ],
      },
      take: 20,
      orderBy: { nome: 'asc' },
    })

    return NextResponse.json({ exames })
  } catch (error) {
    console.error('Erro ao buscar exames:', error)
    return NextResponse.json({ error: 'Erro ao buscar exames' }, { status: 500 })
  }
}
