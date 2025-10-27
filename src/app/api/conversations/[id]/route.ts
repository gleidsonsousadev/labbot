import { Prisma } from '@prisma/client'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const updateConversationSchema = z.object({
  status: z.enum(['ACTIVE', 'WAITING', 'QUOTED', 'SCHEDULED', 'CLOSED', 'ARCHIVED']).optional(),
  notes: z.string().nullable().optional(),
  tags: z.array(z.string().min(1)).optional(),
  unreadCount: z.number().int().min(0).optional(),
})

async function getConversation(id: string, laboratoryId: string) {
  return prisma.conversation.findFirst({
    where: { id, laboratoryId },
    include: {
      orcamentos: {
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          status: true,
          valorFinal: true,
          createdAt: true,
        },
      },
    },
  })
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth()

    if (!session?.user?.laboratoryId) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })
    }

    const conversation = await getConversation(params.id, session.user.laboratoryId)

    if (!conversation) {
      return NextResponse.json({ error: 'Conversa nao encontrada' }, { status: 404 })
    }

    return NextResponse.json(conversation)
  } catch (error) {
    console.error('Erro ao buscar conversa:', error)
    return NextResponse.json({ error: 'Erro ao buscar conversa' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth()

    if (!session?.user?.laboratoryId) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })
    }

    const payload = updateConversationSchema.parse(await req.json())

    const conversation = await prisma.conversation.findFirst({
      where: { id: params.id, laboratoryId: session.user.laboratoryId },
    })

    if (!conversation) {
      return NextResponse.json({ error: 'Conversa nao encontrada' }, { status: 404 })
    }

    const updateData: Prisma.ConversationUpdateInput = {}

    if (payload.status) {
      updateData.status = payload.status
    }

    if (payload.notes !== undefined) {
      updateData.notes = payload.notes
    }

    if (payload.tags) {
      updateData.tags = payload.tags.map((tag) => tag.toLowerCase())
    }

    if (payload.unreadCount !== undefined) {
      updateData.unreadCount = payload.unreadCount
    }

    const updatedConversation = await prisma.conversation.update({
      where: { id: conversation.id },
      data: updateData,
    })

    return NextResponse.json(updatedConversation)
  } catch (error) {
    console.error('Erro ao atualizar conversa:', error)
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados invalidos', details: error.flatten() }, { status: 400 })
    }
    return NextResponse.json({ error: 'Erro ao atualizar conversa' }, { status: 500 })
  }
}
