import { PrismaClient, OrcamentoStatus, PlanType, SubscriptionStatus, UserRole } from '@prisma/client'
import { addDays, subDays } from 'date-fns'

const prisma = new PrismaClient()

const BASE_EXAMES = [
  { nome: 'Hemograma Completo', preco: 65.9, codigoTUSS: '4030404', sinonimos: ['hemograma', 'CBC'] },
  { nome: 'Glicemia em Jejum', preco: 18.5, codigoTUSS: '4030234', sinonimos: ['glicose'] },
  { nome: 'Colesterol Total', preco: 20.9, codigoTUSS: '4030250', sinonimos: [] },
  { nome: 'Perfil Lipídico', preco: 49.5, codigoTUSS: '4030277', sinonimos: ['lipidograma'] },
  { nome: 'Vitamina D (25 OH)', preco: 110, codigoTUSS: '40306068', sinonimos: [] },
  { nome: 'TSH - Hormônio Estimulante da Tireoide', preco: 42.3, codigoTUSS: '4030452', sinonimos: ['tsh'] },
  { nome: 'T4 Livre', preco: 38.4, codigoTUSS: '4030460', sinonimos: [] },
  { nome: 'PSA Total', preco: 59.9, codigoTUSS: '40306027', sinonimos: ['antígeno prostático'] },
  { nome: 'Ferritina', preco: 44.6, codigoTUSS: '40306029', sinonimos: [] },
  { nome: 'PCR Ultra sensível', preco: 55.0, codigoTUSS: '4030490', sinonimos: ['proteína C reativa'] },
  { nome: 'Ácido Úrico', preco: 18.0, codigoTUSS: '4030218', sinonimos: [] },
  { nome: 'Creatinina', preco: 17.5, codigoTUSS: '4030208', sinonimos: [] },
  { nome: 'Ureia', preco: 16.9, codigoTUSS: '4030207', sinonimos: [] },
  { nome: 'Transaminases (TGO/TGP)', preco: 32.9, codigoTUSS: '4030268', sinonimos: ['AST', 'ALT'] },
  { nome: 'Ácido Lático', preco: 62.3, codigoTUSS: '40306108', sinonimos: [] },
  { nome: 'HBA1c - Hemoglobina Glicada', preco: 39.9, codigoTUSS: '40306074', sinonimos: ['hemoglobina glicada'] },
  { nome: 'Coagulograma', preco: 75.0, codigoTUSS: '40305998', sinonimos: [] },
  { nome: 'Sorologia Dengue', preco: 120.0, codigoTUSS: '40306120', sinonimos: ['dengue IgM IgG'] },
  { nome: 'Beta HCG Quantitativo', preco: 45.0, codigoTUSS: '40302891', sinonimos: ['hcg quantitativo'] },
  { nome: 'Eletroforese de Proteínas', preco: 65.0, codigoTUSS: '40306018', sinonimos: [] },
]

async function ensureTenant() {
  const existing = await prisma.laboratory.findFirst({
    include: { user: true },
  })

  if (existing) {
    return existing
  }

  const user = await prisma.user.create({
    data: {
      email: 'demo@labbot.com',
      password: '$2b$10$QFbC3yc9dVnoSgRGkcXFjeFMpWNa7Rqwh28ykVfoCEN0z7dxyzXlW', // Password123
      name: 'Demo Lab',
      role: UserRole.ADMIN,
      laboratory: {
        create: {
          name: 'Laboratório Demo',
          phone: '62999990000',
          subscription: {
            create: {
              plan: PlanType.PRO,
              status: SubscriptionStatus.ACTIVE,
              monthlyQuotaLimit: 200,
            },
          },
        },
      },
    },
    include: {
      laboratory: true,
    },
  })

  return prisma.laboratory.findUniqueOrThrow({ where: { id: user.laboratory!.id } })
}

async function seedExames(laboratoryId: string) {
  const existing = await prisma.exame.findMany({
    where: { laboratoryId },
    select: { nome: true },
  })

  const existingNames = new Set(existing.map((exam) => exam.nome))
  const novos = BASE_EXAMES.filter((exam) => !existingNames.has(exam.nome))

  if (!novos.length) return

  await prisma.exame.createMany({
    data: novos.map((exam) => ({
      laboratoryId,
      nome: exam.nome,
      precoNormal: exam.preco,
      codigoTUSS: exam.codigoTUSS,
      sinonimos: exam.sinonimos,
      ativo: true,
    })),
  })
}

async function seedOrcamentos(laboratoryId: string) {
  const exames = await prisma.exame.findMany({ where: { laboratoryId } })
  if (exames.length === 0) return

  const statusSequence: OrcamentoStatus[] = ['ENVIADO', 'VISUALIZADO', 'AGENDADO', 'PERDIDO', 'AGENDADO']
  const clientes = ['Ana Souza', 'João Pereira', 'Clara Alves', 'Rafael Lima', 'Marcos Silva']

  for (let index = 0; index < statusSequence.length; index++) {
    const status = statusSequence[index]
    const cliente = clientes[index]
    const createdAt = subDays(startOfToday(), 5 - index)
    const selectedExames = [exames[index], exames[(index + 5) % exames.length]]

    const itemsData = selectedExames.map((exam) => ({
      exameId: exam.id,
      quantidade: 1,
      precoUnitario: exam.precoNormal,
      precoTotal: exam.precoNormal,
    }))

    const valorTotal = itemsData.reduce((total, item) => total + Number(item.precoTotal), 0)

    await prisma.orcamento.create({
      data: {
        laboratoryId,
        nomeCliente: cliente,
        telefoneCliente: `62988880${index}0`,
        valorTotal,
        descontoAplicado: index % 2 === 0 ? 5 : 0,
        valorFinal: valorTotal - (index % 2 === 0 ? 5 : 0),
        status,
        createdAt,
        enviadoEm: addDays(createdAt, 0),
        agendadoEm: status === 'AGENDADO' ? addDays(createdAt, 1) : null,
        items: {
          create: itemsData,
        },
      },
    })
  }

  // gerar histórico para gráficos
  const baseDate = subDays(new Date(), 29)
  for (let i = 0; i < 30; i++) {
    const date = addDays(baseDate, i)
    await prisma.orcamento.create({
      data: {
        laboratoryId,
        nomeCliente: `Cliente ${i}`,
        telefoneCliente: `6298777${String(i).padStart(4, '0')}`,
        valorTotal: 120 + i * 2,
        descontoAplicado: 0,
        valorFinal: 120 + i * 2,
        status: i % 3 === 0 ? 'AGENDADO' : 'ENVIADO',
        createdAt: date,
        enviadoEm: date,
        items: {
          create: [
            {
              exameId: exames[i % exames.length].id,
              quantidade: 1,
              precoUnitario: exames[i % exames.length].precoNormal,
              precoTotal: exames[i % exames.length].precoNormal,
            },
          ],
        },
      },
    })
  }
}

function startOfToday() {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return now
}

async function main() {
  const laboratory = await ensureTenant()
  await seedExames(laboratory.id)
  await seedOrcamentos(laboratory.id)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (error) => {
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  })
