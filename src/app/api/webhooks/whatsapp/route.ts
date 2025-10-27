import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json()

    if (!payload?.event || !payload?.data) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const { event, data } = payload

    if (event !== 'messages.upsert') {
      return NextResponse.json({ success: true })
    }

    const telefone = data?.key?.remoteJid?.replace('@s.whatsapp.net', '')
    const messageId = data?.key?.id

    if (!telefone) {
      return NextResponse.json({ error: 'Invalid phone' }, { status: 400 })
    }

    console.log('Webhook WhatsApp recebido', {
      event,
      telefone,
      messageId,
      timestamp: new Date().toISOString(),
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erro no webhook de WhatsApp:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
