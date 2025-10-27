import type { NextRequest } from 'next/server'

import { prisma } from '@/lib/prisma'

interface ValidateApiKeyResult {
  valid: boolean
  laboratory: Awaited<ReturnType<typeof findLaboratoryByApiKey>> | null
}

async function findLaboratoryByApiKey(apiKey: string) {
  return prisma.laboratory.findFirst({
    where: { apiKey },
    include: { subscription: true },
  })
}

export async function validateApiKey(req: NextRequest): Promise<ValidateApiKeyResult> {
  const authHeader = req.headers.get('authorization')

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { valid: false, laboratory: null }
  }

  const apiKey = authHeader.replace('Bearer ', '').trim()

  if (!apiKey) {
    return { valid: false, laboratory: null }
  }

  const laboratory = await findLaboratoryByApiKey(apiKey)

  if (!laboratory) {
    return { valid: false, laboratory: null }
  }

  const subscriptionStatus = laboratory.subscription?.status
  const isSubscriptionActive = subscriptionStatus === 'ACTIVE' || subscriptionStatus === 'TRIALING'

  if (!isSubscriptionActive) {
    return { valid: false, laboratory: null }
  }

  return { valid: true, laboratory }
}
