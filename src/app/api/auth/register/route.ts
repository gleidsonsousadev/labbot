import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { registerSchema } from '@/lib/validations/auth'
import bcrypt from 'bcryptjs'

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const validatedData = registerSchema.parse(body)

    const normalizedCnpj = validatedData.cnpj ? validatedData.cnpj.replace(/\D/g, '') : null
    const normalizedPhone = validatedData.phone ? validatedData.phone.replace(/\D/g, '') : null

    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email já cadastrado' },
        { status: 400 }
      )
    }

    const hashedPassword = await bcrypt.hash(validatedData.password, 10)

    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        password: hashedPassword,
        laboratory: {
          create: {
            name: validatedData.laboratoryName,
            cnpj: normalizedCnpj || null,
            phone: normalizedPhone,
            subscription: {
              create: {
                plan: 'FREE',
                status: 'TRIALING',
                monthlyQuotaLimit: 50,
                stripeCurrentPeriodEnd: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
              },
            },
          },
        },
      },
      include: {
        laboratory: {
          include: {
            subscription: true,
          },
        },
      },
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Conta criada com sucesso! Faça login para continuar.',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('Registration error:', error)

    if (error?.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.errors },
        { status: 400 }
      )
    }

    // Prisma unique constraint errors
    if (error?.code === 'P2002') {
      const target = Array.isArray(error?.meta?.target) ? error.meta.target.join(',') : String(error?.meta?.target || '')
      const msg = target.includes('email')
        ? 'Email já cadastrado'
        : target.includes('cnpj')
          ? 'CNPJ já cadastrado'
          : 'Registro já existe'
      return NextResponse.json({ error: msg }, { status: 409 })
    }

    return NextResponse.json(
      { error: 'Erro ao criar conta. Tente novamente.' },
      { status: 500 }
    )
  }
}
