# LabBot AI Agent - n8n Workflow

## Workflow Overview

### 1. Trigger: Evolution API Webhook
- Method: POST
- Path: `/webhook/labbot`
- Receives every WhatsApp message

### 2. Router: Message Type
Switch node with three branches:
- IMAGE: `{{ $json.data.message.imageMessage !== undefined }}`
- TEXT: `{{ $json.data.message.conversation !== undefined }}`
- PDF: `{{ $json.data.message.documentMessage !== undefined }}`

---

## Full Flow - Image Intake

### Node 1: Extract Data
**Code Node**
```javascript
const telefone = $input.item.json.data.key.remoteJid.replace('@s.whatsapp.net', '');
const nomeCliente = $input.item.json.data.pushName;
const imageUrl = $input.item.json.data.message.imageMessage.url;
const messageId = $input.item.json.data.key.id;

return {
  json: { telefone, nomeCliente, imageUrl, messageId }
};
```

### Node 2: Acknowledge Receipt
**HTTP Request: Evolution API**
```json
POST https://evolution-api.com/message/sendText/{instance}
{
  "number": "{{ $json.telefone }}",
  "text": "Recebi sua imagem! Analise em andamento..."
}
```

### Node 3: Download Image
**HTTP Request**
- Method: GET
- URL: `{{ $json.imageUrl }}`
- Response Format: File
- Binary Property: `image`

### Node 4: Analyze with GPT-4 Vision
**OpenAI Node**
- Model: `gpt-4-vision-preview`
- System Message:
```
Voce analisa pedidos medicos brasileiros.
Extraia todos os exames mencionados.
Retorne apenas um array JSON: ["Exame 1", "Exame 2"]
```

### Node 5: Fetch Exams in LabBot
**HTTP Request**
```
POST https://seu-labbot.com/api/v1/exames/batch
Headers: Authorization: Bearer {API_KEY}
Body: { "exames": {{ $json.choices[0].message.content }} }
```

### Node 6: Create Conversation
**HTTP Request**
```
POST https://seu-labbot.com/api/v1/conversations/create
Headers: Authorization: Bearer {API_KEY}
Body: {
  "telefone": "{{ $json.telefone }}",
  "nomeCliente": "{{ $json.nomeCliente }}"
}
```

### Node 7: Build Quotation
**HTTP Request**
```
POST https://seu-labbot.com/api/v1/orcamentos/create
Headers: Authorization: Bearer {API_KEY}
Body: {
  "telefone": "{{ $json.telefone }}",
  "nomeCliente": "{{ $json.nomeCliente }}",
  "conversationId": "{{ $json.conversationId }}",
  "exames": {{ $json.encontrados.map(e => ({ exameId: e.id, quantidade: 1 })) }},
  "imagemPedido": "{{ $json.imageUrl }}"
}
```

### Node 8: Format WhatsApp Message
**Code Node**
```javascript
const { exames, valorTotal, valorFinal, descontoAplicado } = $input.item.json;

let msg = `ORCAMENTO - LAB ABC\n\n`;
msg += `EXAMES:\n\n`;

exames.forEach(e => {
  msg += `- ${e.nome}\n`;
  msg += `  Valor: R$ ${e.preco.toFixed(2)}\n`;
  if (e.tempoResultado) {
    msg += `  Tempo resultado: ${e.tempoResultado}\n`;
  }
  msg += '\n';
});

msg += `------------------------\n\n`;
msg += `Total com desconto: R$ ${valorFinal.toFixed(2)}\n\n`;
msg += `Responda SIM para agendar.`;

return { json: { mensagem: msg, telefone: $json.telefone } };
```

### Node 9: Send Quote via WhatsApp
**HTTP Request: Evolution API**
```json
POST https://evolution-api.com/message/sendText/{instance}
{
  "number": "{{ $json.telefone }}",
  "text": "{{ $json.mensagem }}"
}
```

### Node 10: Persist Messages in LabBot
**HTTP Request (two calls)**
```
POST https://seu-labbot.com/api/v1/messages/create
Headers: Authorization: Bearer {API_KEY}

Inbound message:
{
  "conversationId": "{{ $json.conversationId }}",
  "content": "[Imagem do pedido]",
  "contentType": "IMAGE",
  "direction": "INBOUND",
  "mediaUrl": "{{ $json.imageUrl }}"
}

Outbound message:
{
  "conversationId": "{{ $json.conversationId }}",
  "content": "{{ $json.mensagem }}",
  "contentType": "TEXT",
  "direction": "OUTBOUND",
  "sentBy": "ia"
}
```

---

## Text Flow

Follow the same steps, but:
1. Use GPT-4 Turbo instead of the Vision model.
2. Detect intent of the message.
3. Branch by intent:
   - `LISTAR_EXAMES` -> fetch exams and build quote.
   - `CONFIRMAR_AGENDAMENTO` -> offer time slots.
   - `PERGUNTA` -> respond with LabBot knowledge base.

---

## n8n Environment Variables

```
LABBOT_API_URL=https://seu-labbot.com
LABBOT_API_KEY=lbk_xxxxx
EVOLUTION_API_URL=https://evolution-api.com
EVOLUTION_INSTANCE=instance_name
OPENAI_API_KEY=sk-xxxxx
```

---

## Manual Tests

1. Send a medical order image -> expect quotation reply.
2. Send text "quero hemograma" -> expect quotation reply.
3. Reply "SIM" -> expect available time slots.
4. Check the Inbox page -> conversation should appear.

---

## Troubleshooting

| Error | Cause | Fix |
| --- | --- | --- |
| 401 Unauthorized | API key invalid | Generate a new key at `/settings/whatsapp` |
| GPT timeout | Large or low quality image | Increase timeout or improve image quality |
| Exam not found | Catalog outdated | Update exams in the LabBot dashboard |
| Duplicate messages | Webhook called twice | Ensure idempotency using `whatsappId` |

---

## Next Steps

- Automate follow-up after sending quotes.
- Send appointment reminders automatically.
- Integrate with the laboratory scheduling system.
- Generate a daily summary of new conversations.
