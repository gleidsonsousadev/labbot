import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

function examesToCsv(exames: any[]) {
  const headers = [
    'nome',
    'sinonimos',
    'codigoTUSS',
    'precoNormal',
    'precoUrgente',
    'precoConvenio',
    'preparo',
    'tempoResultado',
    'ativo',
  ]

  const rows = exames.map((exame) => [
    `"${(exame.nome ?? '').replace(/"/g, '""')}"`,
    `"${(exame.sinonimos ?? []).join('|').replace(/"/g, '""')}"`,
    `"${(exame.codigoTUSS ?? '').replace(/"/g, '""')}"`,
    exame.precoNormal ?? '',
    exame.precoUrgente ?? '',
    exame.precoConvenio ?? '',
    `"${(exame.preparo ?? '').replace(/"/g, '""')}"`,
    `"${(exame.tempoResultado ?? '').replace(/"/g, '""')}"`,
    exame.ativo ? 'true' : 'false',
  ])

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n')
}

export async function GET() {
  try {
    const session = await auth()

    if (!session?.user?.laboratoryId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const exames = await prisma.exame.findMany({
      where: {
        laboratoryId: session.user.laboratoryId,
      },
      orderBy: { nome: 'asc' },
    })

    const csv = examesToCsv(exames)
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="exames.csv"',
      },
    })
  } catch (error) {
    console.error('Error exporting exames:', error)
    return NextResponse.json({ error: 'Erro ao exportar exames' }, { status: 500 })
  }
}
