import { z } from 'zod';

export const accionSchema = z.object({
  id_modulo: z.number().min(1, 'El módulo es requerido'),
  codigo: z.string().min(1, 'El código es requerido'),
  nombre: z.string().min(1, 'El nombre es requerido'),
  descripcion: z.string().optional(),
  requiere_autorizacion: z.boolean(),
  nivel_criticidad: z.string().min(1, 'El nivel de criticidad es requerido'),
  orden_visualizacion: z.number().min(1, 'El orden de visualización debe ser mayor a 0'),
  activo: z.boolean(),
});

export const duplicateAccionSchema = z.object({
  nuevoCodigo: z.string().min(1, 'El código es requerido'),
  nuevoNombre: z.string().min(1, 'El nombre es requerido'),
});

export type AccionFormData = z.infer<typeof accionSchema>;
export type DuplicateAccionFormData = z.infer<typeof duplicateAccionSchema>;