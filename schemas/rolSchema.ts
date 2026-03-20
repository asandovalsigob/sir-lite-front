import { z } from 'zod';

const limitesGeneralesSchema = z.object({
  max_autorizacion_monetaria: z.number().optional(),
  puede_aprobar_vacaciones: z.boolean().optional(),
  acceso_datos_confidenciales: z.boolean().optional(),
  puede_crear_usuarios: z.boolean().optional(),
}).optional();

export const rolSchema = z.object({
  codigo: z.string().min(1, 'El código es requerido'),
  nombre: z.string().min(1, 'El nombre es requerido'),
  descripcion: z.string().optional(),
  categoria: z.string().optional(),
  nivel: z.string().optional(),
  departamento: z.string().optional(),
  prioridad_orden: z.number().min(1, 'La prioridad debe ser mayor a 0'),
  es_rol_principal: z.boolean(),
  puede_ser_por_defecto: z.boolean(),
  requiere_aprobacion: z.boolean(),
  limites_generales: limitesGeneralesSchema,
  activo: z.boolean(),
});

export type RolFormData = z.infer<typeof rolSchema>;