import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { sanitizePhone } from '@/lib/format'

const updateSchema = z.object({
  whatsappNumber: z.string().optional(),
  providerUrl: z.string().url().optional(),
  whatsappActive: z.boolean().optional(),
})

export async function GET() {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })
    }

    const laboratory = await prisma.laboratory.findUnique({
      where: { userId: session.user.id },
      select: {
        apiKey: true,
        whatsappNumber: true,
        whatsappProviderUrl: true,
        whatsappActive: true,
      },
    })

    if (!laboratory) {
      return NextResponse.json({ error: 'Laboratorio nao encontrado' }, { status: 404 })
    }

    return NextResponse.json({
      apiKey: laboratory.apiKey ?? '',
      whatsappNumber: laboratory.whatsappNumber ?? '',
      providerUrl: laboratory.whatsappProviderUrl ?? '',
      whatsappActive: laboratory.whatsappActive,
    })
  } catch (error) {
    console.error('Erro ao carregar configuracoes WhatsApp:', error)
    return NextResponse.json({ error: 'Erro ao carregar configuracoes' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })
    }

    const body = await req.json()
    const parsed = updateSchema.parse(body)

    const whatsappNumber =
      parsed.whatsappNumber !== undefined ? sanitizePhone(parsed.whatsappNumber) : undefined

    const laboratory = await prisma.laboratory.update({
      where: { userId: session.user.id },
      data: {
        whatsappNumber,
        whatsappProviderUrl: parsed.providerUrl,
        whatsappActive:
          parsed.whatsappActive ??
          Boolean((parsed.providerUrl ?? undefined) && (whatsappNumber ?? undefined)),
      },
      select: {
        apiKey: true,
        whatsappNumber: true,
        whatsappProviderUrl: true,
        whatsappActive: true,
      },
    })

    return NextResponse.json({
      apiKey: laboratory.apiKey ?? '',
      whatsappNumber: laboratory.whatsappNumber ?? '',
      providerUrl: laboratory.whatsappProviderUrl ?? '',
      whatsappActive: laboratory.whatsappActive,
    })
  } catch (error: any) {
    console.error('Erro ao salvar configuracoes WhatsApp:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados invalidos', details: error.flatten() },
        { status: 400 },
      )
    }

    return NextResponse.json({ error: 'Erro ao salvar configuracoes' }, { status: 500 })
  }
}
