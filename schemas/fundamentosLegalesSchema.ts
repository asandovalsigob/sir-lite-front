import { z } from 'zod';

export const fundamentoLegalSchema = z.object({
  codigo: z.string().min(1, 'El código es requerido'),
  nombre: z.string().min(1, 'El nombre es requerido'),
  descripcion: z.string().min(10, 'La descripción debe tener al menos 10 caracteres'),
  articuloCompleto: z.string().min(1, 'El artículo completo es requerido'),
  tipoFundamento: z.string().min(1, 'El tipo de fundamento es requerido'),
});

export const fundamentoLegalEditSchema = fundamentoLegalSchema.extend({
  activo: z.boolean().optional(),
});

export type FundamentoLegalFormData = z.infer<typeof fundamentoLegalSchema>;
export type FundamentoLegalEditFormData = z.infer<typeof fundamentoLegalEditSchema>;
