import { z } from 'zod';

export const estadoSchema = z.object({
  nombreEstado: z.string().min(1, 'El nombre del estado es requerido'),
  claveEstado: z.string().min(1, 'La clave del estado es requerida'),
  abreviatura: z.string().min(1, 'La abreviatura es requerida'),
  activo: z.boolean(),
});

export const estadoEditSchema = z.object({
  nombreEstado: z.string().min(1, 'El nombre del estado es requerido'),
  abreviatura: z.string().min(1, 'La abreviatura es requerida'),
  activo: z.boolean(),
});

export type EstadoFormData = z.infer<typeof estadoSchema>;
export type EstadoEditFormData = z.infer<typeof estadoEditSchema>;
