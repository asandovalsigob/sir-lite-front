import { z } from 'zod';

export const cajaSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido'),
  ubicacion: z.string().min(1, 'La ubicación es requerida'),
  tipoVentanilla: z.string().min(1, 'El tipo de ventanilla es requerido'),
  activa: z.boolean(),
});

export const cajaEditSchema = cajaSchema.partial();

export type CajaFormData = z.infer<typeof cajaSchema>;
export type CajaEditFormData = z.infer<typeof cajaEditSchema>;
