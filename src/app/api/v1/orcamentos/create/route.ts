import { Prisma } from '@prisma/client'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

import { validateApiKey } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'

const orcamentoSchema = z.object({
  telefone: z.string().min(8),
  nomeCliente: z.string().min(1).optional(),
  conversationId: z.string().cuid(),
  imagemPedido: z.string().url().optional(),
  exames: z
    .array(
      z.object({
        exameId: z.string().cuid(),
        quantidade: z.number().int().positive().default(1),
      }),
    )
    .min(1),
})

function calculateDiscount(subtotal: number) {
  if (subtotal > 500) return 15
  if (subtotal > 300) return 10
  if (subtotal > 150) return 5
  return 0
}

export async function POST(req: NextRequest) {
  try {
    const { valid, laboratory } = await validateApiKey(req)

    if (!valid || !laboratory) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = orcamentoSchema.parse(await req.json())

    const conversation = await prisma.conversation.findFirst({
      where: {
        id: payload.conversationId,
        laboratoryId: laboratory.id,
      },
    })

    if (!conversation) {
      return NextResponse.json({ error: 'Conversa nao encontrada' }, { status: 404 })
    }

    const examesIds = payload.exames.map((item) => item.exameId)
    const exames = await prisma.exame.findMany({
      where: {
        id: { in: examesIds },
        laboratoryId: laboratory.id,
        ativo: true,
      },
    })

    if (exames.length === 0) {
      return NextResponse.json({ error: 'Nenhum exame encontrado' }, { status: 404 })
    }

    let subtotal = 0

    const itemsData = payload.exames
      .map((item) => {
        const exame = exames.find((ex) => ex.id === item.exameId)
        if (!exame) return null

        const precoUnitario = Number(exame.precoNormal)
        const precoTotal = precoUnitario * item.quantidade
        subtotal += precoTotal

        return {
          exameId: exame.id,
          quantidade: item.quantidade,
          precoUnitario: new Prisma.Decimal(precoUnitario),
          precoTotal: new Prisma.Decimal(precoTotal),
        }
      })
      .filter(Boolean) as {
      exameId: string
      quantidade: number
      precoUnitario: Prisma.Decimal
      precoTotal: Prisma.Decimal
    }[]

    if (itemsData.length === 0) {
      return NextResponse.json({ error: 'Nenhum exame valido informado' }, { status: 400 })
    }

    const descontoAplicado = calculateDiscount(subtotal)
    const valorFinal = subtotal * (1 - descontoAplicado / 100)

    const orcamento = await prisma.orcamento.create({
      data: {
        laboratoryId: laboratory.id,
        conversationId: conversation.id,
        telefoneCliente: payload.telefone,
        nomeCliente: payload.nomeCliente ?? conversation.nomeCliente,
        imagemPedido: payload.imagemPedido,
        valorTotal: new Prisma.Decimal(subtotal),
        descontoAplicado: new Prisma.Decimal(descontoAplicado),
        valorFinal: new Prisma.Decimal(valorFinal),
        status: 'ENVIADO',
        items: {
          create: itemsData,
        },
      },
      include: {
        items: {
          include: {
            exame: true,
          },
        },
      },
    })

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { status: 'QUOTED' },
    })

    const examesFormatados = orcamento.items.map((item) => ({
      nome: item.exame.nome,
      preco: Number(item.precoUnitario),
      preparo: item.exame.preparo ?? undefined,
      tempoResultado: item.exame.tempoResultado ?? undefined,
    }))

    return NextResponse.json(
      {
        id: orcamento.id,
        valorTotal: subtotal,
        descontoAplicado,
        valorFinal,
        exames: examesFormatados,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error('Erro ao criar orcamento:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados invalidos', details: error.flatten() }, { status: 400 })
    }

    return NextResponse.json({ error: 'Erro ao criar orcamento' }, { status: 500 })
  }
}
