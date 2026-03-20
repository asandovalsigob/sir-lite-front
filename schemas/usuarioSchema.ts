import { z } from 'zod';

export const usuarioSchema = z.object({
  id_empresa: z.string().min(1, 'La empresa es requerida'),
  numero_empleado: z.string().min(1, 'El número de empleado es requerido'),
  nombre_usuario: z.string().min(1, 'El nombre de usuario es requerido'),
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'La contraseña es requerida'),
  nombre: z.string().min(1, 'El nombre es requerido'),
  apellido_paterno: z.string().min(1, 'El apellido paterno es requerido'),
  apellido_materno: z.string().min(1, 'El apellido materno es requerido'),
  curp: z.string().optional().or(z.literal('')),
  rfc: z.string().optional().or(z.literal('')),
  departamento: z.string().min(1, 'El departamento es requerido'),
  puesto: z.string().min(1, 'El puesto es requerido'),
  nivel: z.string().min(1, 'El nivel es requerido'),
  fecha_ingreso: z.string().optional().or(z.literal('')),
  id_horario_base: z.string().min(1, 'El horario base es requerido'),
  telefono: z.string().optional().or(z.literal('')),
  extension: z.string().optional().or(z.literal('')),
  activo: z.boolean(),
});

export const usuarioEditSchema = usuarioSchema.omit({ password: true });

export type UsuarioFormData = z.infer<typeof usuarioSchema>;
export type UsuarioEditFormData = z.infer<typeof usuarioEditSchema>;