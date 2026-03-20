import { z } from 'zod';

const limitacionHorarioSchema = z.object({
  dias_permitidos: z.array(z.string()).optional(),
  hora_inicio: z.string().optional(),
  hora_fin: z.string().optional(),
  zona_horaria: z.string().optional(),
  excepciones: z.record(z.string(), z.object({ hora_fin: z.string().optional() })).optional(),
}).optional();

const limitacionTerritorialSchema = z.object({
  sucursales: z.array(z.string()).optional(),
  departamentos: z.array(z.string()).optional(),
  areas: z.array(z.string()).optional(),
  restricciones_ip: z.array(z.string()).optional(),
}).optional();

const condicionesEspecialesSchema = z.object({
  max_transacciones_dia: z.number().optional(),
  max_monto_transaccion: z.number().optional(),
  requiere_doble_validacion: z.boolean().optional(),
  dias_espera_entre_transacciones: z.number().optional(),
  horarios_especiales: z
    .record(z.string(), z.object({ hora_fin: z.string().optional(), max_transacciones: z.number().optional() }))
    .optional(),
  alertas: z
    .object({
      notificar_supervisor_en_monto: z.number().optional(),
      notificar_gerente_en_monto: z.number().optional(),
    })
    .optional(),
}).optional();

export const permisoSchema = z.object({
  id_rol: z.string().min(1, 'El ID del rol es requerido'),
  id_modulo_accion: z.string().min(1, 'El ID de la acción del módulo es requerido'),
  permitido: z.boolean(),
  limitacion_monetaria: z.number().optional().nullable(),
  limitacion_horario: limitacionHorarioSchema,
  limitacion_territorial: limitacionTerritorialSchema,
  requiere_autorizacion: z.boolean().optional(),
  nivel_autorizacion_requerido: z.string().optional().nullable(),
  condiciones_especiales: condicionesEspecialesSchema,
  activo: z.boolean().optional(),
});

export const permisoUpdateSchema = z.object({
  permitido: z.boolean().optional(),
  limitacion_monetaria: z.number().optional().nullable(),
  limitacion_horario: limitacionHorarioSchema,
  limitacion_territorial: limitacionTerritorialSchema,
  requiere_autorizacion: z.boolean().optional(),
  nivel_autorizacion_requerido: z.string().optional().nullable(),
  condiciones_especiales: condicionesEspecialesSchema,
  activo: z.boolean().optional(),
});

export type PermisoFormData = z.infer<typeof permisoSchema>;
export type PermisoUpdateData = z.infer<typeof permisoUpdateSchema>;