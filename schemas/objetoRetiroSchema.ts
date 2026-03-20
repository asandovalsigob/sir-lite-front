import { z } from "zod";

export const createObjetoRetiroSchema = z.object({
  codigo: z.string()
    .min(1, "El código es requerido")
    .min(3, "El código debe tener al menos 3 caracteres"),
  nombre: z.string()
    .min(1, "El nombre es requerido")
    .min(2, "El nombre debe tener al menos 2 caracteres"),
  descripcion: z.union([z.string(), z.null()]).optional(),
  requiereInventario: z.boolean(),
  requiereYarda: z.boolean(),
  requiereGrua: z.boolean(),
  activo: z.boolean(),
});

export const updateObjetoRetiroSchema = createObjetoRetiroSchema.partial();

export type CreateObjetoRetiroFormData = z.infer<typeof createObjetoRetiroSchema>;
export type UpdateObjetoRetiroFormData = z.infer<typeof updateObjetoRetiroSchema>;
