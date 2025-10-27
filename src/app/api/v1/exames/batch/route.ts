import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { validateApiKey } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'

const batchSchema = z.object({
  exames: z.array(z.string().min(1)),
})

export async function POST(req: NextRequest) {
  try {
    const { valid, laboratory } = await validateApiKey(req)

    if (!valid || !laboratory) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsedBody = batchSchema.safeParse(await req.json())

    if (!parsedBody.success) {
      return NextResponse.json({ error: 'Dados invalidos', details: parsedBody.error.flatten() }, { status: 400 })
    }

    const encontradosDetalhes: Awaited<ReturnType<typeof prisma.exame.findFirst>>[] = []
    const naoEncontrados: string[] = []

    for (const nomeExame of parsedBody.data.exames) {
      const sanitized = nomeExame.trim()
      if (!sanitized) continue

      const exame = await prisma.exame.findFirst({
        where: {
          laboratoryId: laboratory.id,
          ativo: true,
          OR: [
            { nome: { contains: sanitized, mode: 'insensitive' } },
            { codigoTUSS: { contains: sanitized, mode: 'insensitive' } },
            { sinonimos: { has: sanitized.toLowerCase() } },
            { sinonimos: { has: sanitized } },
          ],
        },
      })

      if (exame) {
        encontradosDetalhes.push(exame)
      } else {
        naoEncontrados.push(nomeExame)
      }
    }

    return NextResponse.json({ encontrados: encontradosDetalhes, naoEncontrados })
  } catch (error) {
    console.error('Erro ao buscar exames batch:', error)
    return NextResponse.json({ error: 'Erro ao buscar exames' }, { status: 500 })
  }
}
