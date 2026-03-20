import { z } from 'zod';

export const patrullaSchema = z.object({
  numeroPatrulla: z.string().min(1, 'El número de patrulla es requerido'),
  placas: z.string().min(1, 'Las placas son requeridas'),
  modelo: z.string().min(1, 'El modelo es requerido'),
  activo: z.boolean(),
});

export const patrullaEditSchema = patrullaSchema.partial();

export type PatrullaFormData = z.infer<typeof patrullaSchema>;
export type PatrullaEditFormData = z.infer<typeof patrullaEditSchema>;
