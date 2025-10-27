import { NextRequest, NextResponse } from 'next/server'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.laboratoryId) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const conversationId = searchParams.get('conversationId')

    if (!conversationId) {
      return NextResponse.json({ error: 'conversationId eh obrigatorio' }, { status: 400 })
    }

    const conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, laboratoryId: session.user.laboratoryId },
      select: { id: true },
    })

    if (!conversation) {
      return NextResponse.json({ error: 'Conversa nao encontrada' }, { status: 404 })
    }

    const messages = await prisma.message.findMany({
      where: { conversationId: conversation.id },
      orderBy: { sentAt: 'asc' },
    })

    return NextResponse.json(messages)
  } catch (error) {
    console.error('Erro ao listar mensagens:', error)
    return NextResponse.json({ error: 'Erro ao listar mensagens' }, { status: 500 })
  }
}
