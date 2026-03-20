import { z } from 'zod';

export const oficialSchema = z.object({
  numeroOficial: z.string().min(1, 'El número de oficial es requerido'),
  nombre: z.string().min(1, 'El nombre es requerido'),
  apellidoPaterno: z.string().min(1, 'El apellido paterno es requerido'),
  apellidoMaterno: z.string().min(1, 'El apellido materno es requerido'),
  activo: z.boolean(),
  idUsuario: z.number().optional(),
});

export const oficialEditSchema = oficialSchema.partial();

export type OficialFormData = z.infer<typeof oficialSchema>;
export type OficialEditFormData = z.infer<typeof oficialEditSchema>;
