import { z } from "zod";

export const createEstadoRetiroSchema = z.object({
  codigo: z.string().min(1, "El código es requerido"),
  nombre: z.string().min(1, "El nombre es requerido"),
  descripcion: z.string().min(1, "La descripción es requerida"),
  activo: z.boolean(),
});

export const updateEstadoRetiroSchema = z.object({
  codigo: z.string().min(1, "El código es requerido").optional(),
  nombre: z.string().min(1, "El nombre es requerido").optional(),
  descripcion: z.string().min(1, "La descripción es requerida").optional(),
  activo: z.boolean().optional(),
});

export type CreateEstadoRetiroFormData = z.infer<typeof createEstadoRetiroSchema>;
export type UpdateEstadoRetiroFormData = z.infer<typeof updateEstadoRetiroSchema>;
