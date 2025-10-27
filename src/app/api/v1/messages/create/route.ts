import { Prisma } from '@prisma/client'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { validateApiKey } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'

const messageSchema = z.object({
  conversationId: z.string().cuid(),
  content: z.string().default(''),
  contentType: z.enum(['TEXT', 'IMAGE', 'DOCUMENT', 'AUDIO', 'VIDEO', 'SYSTEM', 'STICKER']).default('TEXT'),
  direction: z.enum(['INBOUND', 'OUTBOUND']),
  whatsappId: z.string().optional(),
  mediaUrl: z.string().url().optional(),
  mediaMimeType: z.string().optional(),
  mediaFilename: z.string().optional(),
  sentBy: z.string().optional(),
  status: z.enum(['PENDING', 'SENT', 'DELIVERED', 'READ', 'FAILED']).optional(),
})

export async function POST(req: NextRequest) {
  try {
    const { valid, laboratory } = await validateApiKey(req)

    if (!valid || !laboratory) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = messageSchema.parse(await req.json())

    const conversation = await prisma.conversation.findFirst({
      where: {
        id: payload.conversationId,
        laboratoryId: laboratory.id,
      },
    })

    if (!conversation) {
      return NextResponse.json({ error: 'Conversa nao encontrada' }, { status: 404 })
    }

    const message = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        content: payload.content,
        contentType: payload.contentType,
        direction: payload.direction,
        mediaUrl: payload.mediaUrl,
        mediaMimeType: payload.mediaMimeType,
        mediaFilename: payload.mediaFilename,
        whatsappId: payload.whatsappId,
        sentBy: payload.sentBy,
        status: payload.status ?? 'SENT',
      },
    })

    const unreadUpdate =
      payload.direction === 'INBOUND'
        ? { unreadCount: { increment: 1 }, lastMessageAt: message.sentAt }
        : { lastMessageAt: message.sentAt }

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: unreadUpdate,
    })

    return NextResponse.json(message, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar mensagem:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados invalidos', details: error.flatten() }, { status: 400 })
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: 'Mensagem ja registrada' }, { status: 409 })
    }

    return NextResponse.json({ error: 'Erro ao criar mensagem' }, { status: 500 })
  }
}
