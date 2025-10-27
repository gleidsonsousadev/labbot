import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { addDays, format, startOfDay, startOfMonth, subDays } from 'date-fns'

export async function GET() {
  try {
    const session = await auth()

    if (!session?.user?.laboratoryId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const laboratoryId = session.user.laboratoryId
    const now = new Date()
    const inicioHoje = startOfDay(now)
    const inicioSemana = subDays(inicioHoje, 7)
    const inicioMes = startOfMonth(now)
    const inicioUltimos30 = subDays(inicioHoje, 29)

    const [orcamentosHoje, orcamentosSemana, orcamentosMes, ticketAgg, totalAgendados, totalEnviados, itensAgrupados, orcamentosUltimos30] =
      await Promise.all([
        prisma.orcamento.count({
          where: {
            laboratoryId,
            createdAt: {
              gte: inicioHoje,
            },
          },
        }),
        prisma.orcamento.count({
          where: {
            laboratoryId,
            createdAt: {
              gte: inicioSemana,
            },
          },
        }),
        prisma.orcamento.count({
          where: {
            laboratoryId,
            createdAt: {
              gte: inicioMes,
            },
          },
        }),
        prisma.orcamento.aggregate({
          where: {
            laboratoryId,
          },
          _avg: {
            valorFinal: true,
          },
        }),
        prisma.orcamento.count({
          where: {
            laboratoryId,
            status: 'AGENDADO',
          },
        }),
        prisma.orcamento.count({
          where: {
            laboratoryId,
            status: { in: ['ENVIADO', 'VISUALIZADO', 'AGENDADO'] },
          },
        }),
        prisma.orcamentoItem.groupBy({
          by: ['exameId'],
          where: {
            orcamento: {
              laboratoryId,
            },
          },
          _count: {
            exameId: true,
          },
          _sum: {
            precoTotal: true,
          },
          orderBy: {
            _count: {
              exameId: 'desc',
            },
          },
          take: 5,
        }),
        prisma.orcamento.findMany({
          where: {
            laboratoryId,
            createdAt: {
              gte: inicioUltimos30,
              lte: now,
            },
          },
          select: {
            createdAt: true,
            valorFinal: true,
          },
        }),
      ])

    const exameIds = itensAgrupados.map((item) => item.exameId).filter(Boolean) as string[]
    const examesMap =
      exameIds.length > 0
        ? await prisma.exame
            .findMany({
              where: { id: { in: exameIds } },
              select: { id: true, nome: true },
            })
            .then((rows) => Object.fromEntries(rows.map((exame) => [exame.id, exame.nome])))
        : {}

    const topExames = itensAgrupados.map((item, index) => ({
      nome: examesMap[item.exameId] ?? 'Exame removido',
      count: item._count.exameId,
      valor: Number(item._sum.precoTotal ?? 0),
      position: index + 1,
    }))

    const graficoUltimos30Dias = []
    for (let i = 0; i < 30; i++) {
      const current = addDays(inicioUltimos30, i)
      const dateKey = format(current, 'yyyy-MM-dd')
      const metrics = orcamentosUltimos30.filter(
        (orcamento) => format(orcamento.createdAt, 'yyyy-MM-dd') === dateKey
      )

      graficoUltimos30Dias.push({
        data: dateKey,
        orcamentos: metrics.length,
        valor: metrics.reduce((acc, item) => acc + Number(item.valorFinal ?? 0), 0),
      })
    }

    const totalBase = totalEnviados || 1
    const taxaConversao = totalBase > 0 ? (totalAgendados / totalBase) * 100 : 0

    return NextResponse.json({
      orcamentosHoje,
      orcamentosSemana,
      orcamentosMes,
      ticketMedio: Number(ticketAgg._avg.valorFinal ?? 0),
      taxaConversao,
      topExames,
      graficoUltimos30Dias,
    })
  } catch (error) {
    console.error('Error fetching dashboard analytics:', error)
    return NextResponse.json({ error: 'Erro ao carregar métricas' }, { status: 500 })
  }
}
