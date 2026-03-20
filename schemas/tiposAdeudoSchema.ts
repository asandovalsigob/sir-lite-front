import { z } from 'zod';

export const tipoAdeudoSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido').max(100, 'Máximo 100 caracteres'),
  descripcion: z.string().min(1, 'La descripción es requerida').max(500, 'Máximo 500 caracteres'),
  clasificacionIngreso: z.string().min(1, 'La clasificación de ingreso es requerida').max(50, 'Máximo 50 caracteres'),
  cuentaContable: z.string().min(1, 'La cuenta contable es requerida').max(50, 'Máximo 50 caracteres'),
  permiteDescuentos: z.boolean(),
  permiteReincidencia: z.boolean(),
  requiereVehiculo: z.boolean(),
  requierePropiedad: z.boolean(),
  requiereNegocio: z.boolean(),
  generaRecargos: z.boolean(),
  activo: z.boolean(),
});

export const tipoAdeudoEditSchema = tipoAdeudoSchema.partial();

export type TipoAdeudoFormData = z.infer<typeof tipoAdeudoSchema>;
export type TipoAdeudoEditFormData = z.infer<typeof tipoAdeudoEditSchema>;
