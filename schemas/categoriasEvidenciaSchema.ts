import { z } from "zod";

export const createCategoriaEvidenciaSchema = z.object({
  codigo: z.string().min(1, "Código es requerido").max(50, "Código no puede exceder 50 caracteres"),
  nombre: z.string().min(1, "Nombre es requerido").max(255, "Nombre no puede exceder 255 caracteres"),
  descripcion: z.string().min(1, "Descripción es requerida").max(500, "Descripción no puede exceder 500 caracteres"),
  esPublico: z.boolean(),
});

export const updateCategoriaEvidenciaSchema = z.object({
  nombre: z.string().min(1, "Nombre es requerido").max(255, "Nombre no puede exceder 255 caracteres").optional(),
  descripcion: z.string().min(1, "Descripción es requerida").max(500, "Descripción no puede exceder 500 caracteres").optional(),
  esPublico: z.boolean().optional(),
  activo: z.boolean().optional(),
});

export type CreateCategoriaEvidenciaFormData = z.infer<typeof createCategoriaEvidenciaSchema>;
export type UpdateCategoriaEvidenciaFormData = z.infer<typeof updateCategoriaEvidenciaSchema>;
