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

function extractApiKey(req: NextRequest, fallbackKey?: string | null): string | null {
  if (fallbackKey) {
    return fallbackKey
  }

  const authHeader = req.headers.get('authorization') ?? req.headers.get('Authorization')
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim()
    if (token) {
      return token
    }
  }

  const xApiKey = req.headers.get('x-api-key')
  if (xApiKey) {
    const trimmed = xApiKey.trim()
    if (trimmed) {
      return trimmed
    }
  }

  const url = new URL(req.url)
  const queryKey = url.searchParams.get('api_key') ?? url.searchParams.get('key')
  if (queryKey) {
    const trimmed = queryKey.trim()
    if (trimmed) {
      return trimmed
    }
  }

  return null
}

export async function validateApiKey(req: NextRequest, fallbackKey?: string | null): Promise<ValidateApiKeyResult> {
  const apiKey = extractApiKey(req, fallbackKey)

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
