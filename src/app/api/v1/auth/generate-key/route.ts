import { randomBytes } from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'

import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(_req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })
    }

    const laboratory = await prisma.laboratory.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    })

    if (!laboratory) {
      return NextResponse.json({ error: 'Laboratorio nao encontrado' }, { status: 404 })
    }

    const apiKey = `lbk_${randomBytes(32).toString('hex')}`

    await prisma.laboratory.update({
      where: { id: laboratory.id },
      data: { apiKey },
    })

    return NextResponse.json({ apiKey })
  } catch (error) {
    console.error('Erro ao gerar API Key:', error)
    return NextResponse.json({ error: 'Erro ao gerar API Key' }, { status: 500 })
  }
}
