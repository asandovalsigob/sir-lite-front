import { z } from "zod";

export const createYardaSchema = z.object({
  nombre: z.string().min(1, "El nombre es requerido"),
  direccion: z.string().min(1, "La dirección es requerida"),
  telefono: z.string().min(10, "El teléfono debe tener al menos 10 dígitos"),
  encargado: z.string().min(1, "El encargado es requerido"),
  capacidadMaxima: z.number().int().positive("La capacidad debe ser mayor a 0"),
  tarifaDiaria: z.number().positive("La tarifa debe ser mayor a 0"),
  activo: z.boolean(),
});

export const updateYardaSchema = createYardaSchema.partial();

export type CreateYardaFormData = z.infer<typeof createYardaSchema>;
export type UpdateYardaFormData = z.infer<typeof updateYardaSchema>;
