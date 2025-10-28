import { Prisma } from '@prisma/client'
import { NextRequest, NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { validateApiKey } from '@/lib/api-auth'
import { sanitizePhone } from '@/lib/format'

type EvolutionMessage = {
  key?: {
    id?: string
    remoteJid?: string
    fromMe?: boolean
  }
  messageTimestamp?: number | string
  message?: Record<string, any>
  pushName?: string
}

function normalizeMessages(data: any): EvolutionMessage[] {
  if (!data) {
    return []
  }

  if (Array.isArray(data.messages)) {
    return data.messages as EvolutionMessage[]
  }

  if (Array.isArray(data)) {
    return data as EvolutionMessage[]
  }

  if (data.messages) {
    return [data.messages as EvolutionMessage]
  }

  if (data.message) {
    return [data.message as EvolutionMessage]
  }

  return [data as EvolutionMessage]
}

function extractContent(message: EvolutionMessage) {
  const body =
    message.message?.conversation ??
    message.message?.extendedTextMessage?.text ??
    message.message?.imageMessage?.caption ??
    message.message?.videoMessage?.caption ??
    message.message?.documentMessage?.caption ??
    ''

  const media =
    message.message?.imageMessage ??
    message.message?.videoMessage ??
    message.message?.documentMessage ??
    message.message?.audioMessage ??
    null

  const mediaUrl = media?.url ?? null
  const mediaMimeType = media?.mimetype ?? media?.mimetype ?? media?.mimetype ?? null
  const mediaFilename = media?.fileName ?? media?.filename ?? null

  const mediaLabel = media
    ? media?.mimetype?.startsWith('image')
      ? '[imagem]'
      : media?.mimetype?.startsWith('video')
        ? '[video]'
        : media?.mimetype?.startsWith('audio')
          ? '[audio]'
          : '[arquivo]'
    : '[mensagem]'

  const content = body || mediaLabel

  return {
    content,
    mediaUrl,
    mediaMimeType,
    mediaFilename,
  }
}

function resolveTimestamp(message: EvolutionMessage) {
  const timestamp = Number(message.messageTimestamp)
  if (Number.isFinite(timestamp) && timestamp > 0) {
    // Evolution envia timestamp em segundos
    return new Date(timestamp * 1000)
  }
  return new Date()
}

export async function POST(req: NextRequest) {
  try {
    const url = new URL(req.url)
    const fallbackKey = url.searchParams.get('api_key') ?? url.searchParams.get('key')

    const { valid, laboratory } = await validateApiKey(req, fallbackKey)

    if (!valid || !laboratory) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = await req.json()

    if (!payload?.event || !payload?.data) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    if (payload.event !== 'messages.upsert') {
      return NextResponse.json({ success: true })
    }

    const messages = normalizeMessages(payload.data)
    const results: Array<{ whatsappId?: string; status: 'stored' | 'skipped' | 'error'; reason?: string }> = []

    for (const raw of messages) {
      const whatsappId = raw.key?.id
      const remoteJid = raw.key?.remoteJid ?? payload.data.key?.remoteJid
      const telefoneRaw = remoteJid?.replace('@s.whatsapp.net', '') ?? ''
      const telefone = sanitizePhone(telefoneRaw)
      const direction = raw.key?.fromMe ? 'OUTBOUND' : 'INBOUND'
      const sentAt = resolveTimestamp(raw)
      const { content, mediaUrl, mediaMimeType, mediaFilename } = extractContent(raw)

      if (!telefone) {
        results.push({ whatsappId, status: 'skipped', reason: 'telefone-invalido' })
        continue
      }

      try {
        const existingConversation = await prisma.conversation.findUnique({
          where: {
            laboratoryId_telefone: {
              laboratoryId: laboratory.id,
              telefone,
            },
          },
        })

        const nomeCliente = raw.pushName ?? payload.data.pushName ?? existingConversation?.nomeCliente ?? null

        const conversation =
          existingConversation ??
          (await prisma.conversation.create({
            data: {
              laboratoryId: laboratory.id,
              telefone,
              nomeCliente,
              status: 'ACTIVE',
              lastMessageAt: sentAt,
              unreadCount: direction === 'INBOUND' ? 1 : 0,
            },
          }))

        if (!existingConversation && nomeCliente) {
          // conversation already created with name
        } else if (existingConversation && nomeCliente && !existingConversation.nomeCliente) {
          await prisma.conversation.update({
            where: { id: existingConversation.id },
            data: { nomeCliente },
          })
        }

        try {
          await prisma.message.create({
            data: {
              conversationId: conversation.id,
              content,
              contentType: mediaUrl
                ? mediaMimeType?.startsWith('image')
                  ? 'IMAGE'
                  : mediaMimeType?.startsWith('video')
                    ? 'VIDEO'
                    : mediaMimeType?.startsWith('audio')
                      ? 'AUDIO'
                      : 'DOCUMENT'
                : 'TEXT',
              direction: direction === 'OUTBOUND' ? 'OUTBOUND' : 'INBOUND',
              mediaUrl,
              mediaMimeType,
              mediaFilename,
              whatsappId,
              status: direction === 'OUTBOUND' ? 'SENT' : 'DELIVERED',
              sentBy: direction === 'OUTBOUND' ? 'ia' : 'cliente',
              sentAt,
            },
          })
        } catch (error) {
          if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
            results.push({ whatsappId, status: 'skipped', reason: 'duplicated' })
            continue
          }
          throw error
        }

        await prisma.conversation.update({
          where: { id: conversation.id },
          data: {
            lastMessageAt: sentAt,
            ...(direction === 'INBOUND'
              ? {
                  unreadCount: existingConversation ? { increment: 1 } : conversation.unreadCount,
                }
              : {}),
          },
        })

        results.push({ whatsappId, status: 'stored' })
      } catch (error) {
        console.error('Webhook WhatsApp processing error:', error)
        results.push({ whatsappId, status: 'error', reason: 'unexpected-error' })
      }
    }

    return NextResponse.json({ success: true, results })
  } catch (error) {
    console.error('Erro no webhook:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
