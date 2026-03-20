import { z } from 'zod';

const diaHorarioSchema = z.object({
  entrada: z.string().optional(),
  salida: z.string().optional(),
  descanso_inicio: z.string().optional(),
  descanso_fin: z.string().optional(),
}).nullable().optional();

export const horarioSemanalSchema = z.object({
  lunes: diaHorarioSchema,
  martes: diaHorarioSchema,
  miercoles: diaHorarioSchema,
  jueves: diaHorarioSchema,
  viernes: diaHorarioSchema,
  sabado: diaHorarioSchema,
  domingo: diaHorarioSchema,
});

export const horarioSchema = z.object({
  codigo: z.string().min(1, 'El código es requerido'),
  nombre: z.string().min(1, 'El nombre es requerido'),
  descripcion: z.string().optional(),
  horario_semanal: horarioSemanalSchema,
  tipo_horario: z.string().min(1, 'El tipo de horario es requerido'),
  aplica_a_tipo: z.string().min(1, 'El tipo de aplicación es requerido'),
  activo: z.boolean(),
});

export type HorarioFormData = z.infer<typeof horarioSchema>;