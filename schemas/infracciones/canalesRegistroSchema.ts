import { z } from "zod";

export const canalRegistroSchema = z.object({
  codigo: z.string().min(1, "El código es requerido"),
  nombre: z.string().min(1, "El nombre es requerido"),
  descripcion: z.string().optional(),
  tipoCanal: z.string().min(1, "El tipo es requerido").max(30, "El tipo debe tener como máximo 30 caracteres"),
  requiereSincronizacion: z.boolean().optional(),
  activo: z.boolean().optional().default(true),
});

export type CanalRegistroFormData = z.infer<typeof canalRegistroSchema>;

export const canalRegistroEditSchema = canalRegistroSchema.partial();
export type CanalRegistroEditFormData = z.infer<typeof canalRegistroEditSchema>;
