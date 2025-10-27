import { Prisma } from '@prisma/client'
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
    const status = searchParams.get('status')
    const search = searchParams.get('search')?.trim()

    const where: Prisma.ConversationWhereInput = {
      laboratoryId: session.user.laboratoryId,
    }

    if (status && status !== 'all') {
      where.status = status as any
    }

    if (search) {
      where.OR = [
        { nomeCliente: { contains: search, mode: 'insensitive' } },
        { telefone: { contains: search, mode: 'insensitive' } },
        { tags: { has: search.toLowerCase() } },
      ]
    }

    const conversations = await prisma.conversation.findMany({
      where,
      orderBy: { lastMessageAt: 'desc' },
      select: {
        id: true,
        telefone: true,
        nomeCliente: true,
        status: true,
        lastMessageAt: true,
        unreadCount: true,
        tags: true,
      },
    })

    return NextResponse.json(conversations)
  } catch (error) {
    console.error('Erro ao listar conversas:', error)
    return NextResponse.json({ error: 'Erro ao listar conversas' }, { status: 500 })
  }
}
