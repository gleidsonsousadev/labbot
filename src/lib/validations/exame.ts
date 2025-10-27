import { z } from 'zod'

const convertToArray = (value: unknown) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean)
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  }
  return []
}

const convertToNumber = (value: unknown) => {
  if (typeof value === 'number') return value
  if (typeof value === 'string') {
    const sanitized = value
      .trim()
      .replace(/[^\d,.-]/g, '')
      .replace(/\.(?=.*\.)/g, '')
      .replace(',', '.')

    if (!sanitized) return NaN
    return parseFloat(sanitized)
  }
  return NaN
}

export const exameSchema = z.object({
  nome: z
    .string()
    .min(3, 'Nome deve ter no mínimo 3 caracteres')
    .max(100, 'Nome deve ter no máximo 100 caracteres'),
  sinonimos: z
    .preprocess((val) => convertToArray(val), z.array(z.string()))
    .optional()
    .transform((val) => val ?? []),
  codigoTUSS: z.string().optional(),
  precoNormal: z.preprocess(
    (val) => {
      const parsed = convertToNumber(val)
      return Number.isNaN(parsed) ? undefined : parsed
    },
    z
      .number({ invalid_type_error: 'Preço é obrigatório' })
      .positive('Preço deve ser maior que zero')
  ),
  precoUrgente: z.preprocess(
    (val) => {
      if (val === undefined || val === null || val === '') return null
      const parsed = convertToNumber(val)
      return Number.isNaN(parsed) ? null : parsed
    },
    z
      .number()
      .nullable()
      .refine((value) => value === null || value >= 0, 'Preço deve ser válido')
  ),
  precoConvenio: z.preprocess(
    (val) => {
      if (val === undefined || val === null || val === '') return null
      const parsed = convertToNumber(val)
      return Number.isNaN(parsed) ? null : parsed
    },
    z
      .number()
      .nullable()
      .refine((value) => value === null || value >= 0, 'Preço deve ser válido')
  ),
  preparo: z.string().optional(),
  tempoResultado: z.string().optional(),
  ativo: z.boolean().default(true),
})

export const importExamesSchema = z.object({
  exames: z
    .array(
      z.object({
        nome: z.string(),
        precoNormal: z.number().positive(),
        sinonimos: z.array(z.string()).optional(),
        codigoTUSS: z.string().optional(),
      })
    )
    .min(1, 'Arquivo deve conter pelo menos 1 exame'),
})

export type ExameInput = z.infer<typeof exameSchema>
export type ImportExamesInput = z.infer<typeof importExamesSchema>
