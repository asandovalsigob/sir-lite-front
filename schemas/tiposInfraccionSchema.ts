import { z } from 'zod';

export const tipoInfraccionSchema = z.object({
  codigo: z.string().min(1, 'El código es requerido'),
  nombre: z.string().min(1, 'El nombre es requerido'),
  descripcion: z.string().min(1, 'La descripción es requerida'),
  requiereVehiculo: z.boolean(),
  activo: z.boolean(),
});

export const tipoInfraccionEditSchema = tipoInfraccionSchema.partial();

export type TipoInfraccionFormData = z.infer<typeof tipoInfraccionSchema>;
export type TipoInfraccionEditFormData = z.infer<typeof tipoInfraccionEditSchema>;
