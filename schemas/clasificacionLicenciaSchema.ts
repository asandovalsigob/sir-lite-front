import { z } from 'zod';

export const clasificacionLicenciaSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido'),
  descripcion: z.string().min(1, 'La descripción es requerida'),
  activo: z.boolean(),
});

export const clasificacionLicenciaEditSchema = clasificacionLicenciaSchema.partial();

export type ClasificacionLicenciaFormData = z.infer<typeof clasificacionLicenciaSchema>;
export type ClasificacionLicenciaEditFormData = z.infer<typeof clasificacionLicenciaEditSchema>;
