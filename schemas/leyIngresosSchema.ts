import { z } from 'zod';

export const leyIngresosSchema = z.object({
  anioVigencia: z.number().int().min(1900).max(2100, 'Año inválido'),
  numeroLey: z.string().min(1, 'El número de ley es requerido'),
  fechaAprobacion: z.string().min(1, 'La fecha de aprobación es requerida'),
  fechaPublicacion: z.string().min(1, 'La fecha de publicación es requerida'),
  fechaInicioVigencia: z.string().min(1, 'La fecha de inicio de vigencia es requerida'),
  fechaFinVigencia: z.string().min(1, 'La fecha de fin de vigencia es requerida'),
  numeroGacetaMunicipal: z.string().min(1, 'El número de gaceta municipal es requerido'),
  numeroSesionCabildo: z.string().min(1, 'El número de sesión de cabildo es requerido'),
  numeroActaCabildo: z.string().min(1, 'El número de acta de cabildo es requerido'),
  esVigente: z.boolean(),
});

export const leyIngresosEditSchema = leyIngresosSchema.partial();

export type LeyIngresosFormData = z.infer<typeof leyIngresosSchema>;
export type LeyIngresosEditFormData = z.infer<typeof leyIngresosEditSchema>;
