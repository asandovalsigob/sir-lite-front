import { z } from 'zod';

export const metodoPagoSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido'),
  descripcion: z.string().min(1, 'La descripción es requerida'),
  requiereValidacion: z.boolean(),
  requiereReferencia: z.boolean(),
  procesamiento: z.string().min(1, 'El tipo de procesamiento es requerido'),
  activo: z.boolean(),
});

export const metodoPagoEditSchema = metodoPagoSchema.partial();

export type MetodoPagoFormData = z.infer<typeof metodoPagoSchema>;
export type MetodoPagoEditFormData = z.infer<typeof metodoPagoEditSchema>;
