import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { validateApiKey } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'

const conversationSchema = z.object({
  telefone: z.string().min(8),
  nomeCliente: z.string().min(1).optional(),
})

export async function POST(req: NextRequest) {
  try {
    const { valid, laboratory } = await validateApiKey(req)

    if (!valid || !laboratory) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = conversationSchema.parse(await req.json())

    let conversation = await prisma.conversation.findUnique({
      where: {
        laboratoryId_telefone: {
          laboratoryId: laboratory.id,
          telefone: payload.telefone,
        },
      },
    })

    const now = new Date()

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          laboratoryId: laboratory.id,
          telefone: payload.telefone,
          nomeCliente: payload.nomeCliente,
          status: 'ACTIVE',
          lastMessageAt: now,
        },
      })

      return NextResponse.json({ ...conversation, isNew: true })
    }

    if (payload.nomeCliente && !conversation.nomeCliente) {
      conversation = await prisma.conversation.update({
        where: { id: conversation.id },
        data: {
          nomeCliente: payload.nomeCliente,
          lastMessageAt: now,
        },
      })
    }

    return NextResponse.json({ ...conversation, isNew: false })
  } catch (error) {
    console.error('Erro ao criar conversa:', error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados invalidos', details: error.flatten() }, { status: 400 })
    }
    return NextResponse.json({ error: 'Erro ao criar conversa' }, { status: 500 })
  }
}
