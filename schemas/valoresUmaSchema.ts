import { z } from 'zod';

export const valorUmaSchema = z.object({
  anio: z.number().int().min(2000).max(2100, 'Año inválido'),
  valorDiario: z.number().positive('El valor diario debe ser positivo'),
  valorMensual: z.number().positive('El valor mensual debe ser positivo'),
  valorAnual: z.number().positive('El valor anual debe ser positivo'),
  fechaVigencia: z.string().datetime('Fecha de vigencia inválida').or(z.string().refine((date) => !isNaN(new Date(date).getTime()), 'Fecha de vigencia inválida')),
  esVigente: z.boolean(),
  diarioOficial: z.string().min(1, 'El diario oficial es requerido'),
  fechaPublicacionDOF: z.string().datetime('Fecha de publicación inválida').or(z.string().refine((date) => !isNaN(new Date(date).getTime()), 'Fecha de publicación inválida')),
});

export const valorUmaEditSchema = z.object({
  valorDiario: z.number().positive('El valor diario debe ser positivo').optional(),
  valorMensual: z.number().positive('El valor mensual debe ser positivo').optional(),
  valorAnual: z.number().positive('El valor anual debe ser positivo').optional(),
  diarioOficial: z.string().min(1, 'El diario oficial es requerido').optional(),
  esVigente: z.boolean().optional(),
});

export type ValorUmaFormData = z.infer<typeof valorUmaSchema>;
export type ValorUmaEditFormData = z.infer<typeof valorUmaEditSchema>;
