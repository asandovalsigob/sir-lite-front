import { z } from 'zod';

export const usoVehiculoSchema = z.object({
  codigo: z.string().min(1, 'El código es requerido').max(50, 'Máximo 50 caracteres'),
  nombre: z.string().min(1, 'El nombre es requerido').max(100, 'Máximo 100 caracteres'),
  descripcion: z.string().min(1, 'La descripción es requerida').max(500, 'Máximo 500 caracteres'),
  requierePermisoEspecial: z.boolean(),
  activo: z.boolean(),
});

export const usoVehiculoEditSchema = usoVehiculoSchema.partial();

export type UsoVehiculoFormData = z.infer<typeof usoVehiculoSchema>;
export type UsoVehiculoEditFormData = z.infer<typeof usoVehiculoEditSchema>;
