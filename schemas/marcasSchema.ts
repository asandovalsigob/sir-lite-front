import { z } from "zod";

/**
 * Schema para validación de Marcas de Vehículos
 */

export const createMarcaSchema = z.object({
  nombre: z
    .string()
    .min(1, "El nombre de la marca es requerido")
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100, "El nombre no puede exceder 100 caracteres")
    .transform((val) => val.trim()), // Limpiar espacios al inicio/final
});

export const updateMarcaSchema = createMarcaSchema.partial();

export type CreateMarcaFormData = z.infer<typeof createMarcaSchema>;
export type UpdateMarcaFormData = z.infer<typeof updateMarcaSchema>;

/**
 * Validación adicional para evitar duplicados (case-insensitive)
 * Usar en el modal cuando se valide contra lista existente
 */
export function validarMarcaNoDuplicada(
  nombre: string,
  marcasExistentes: { nombre: string }[]
): boolean {
  const nombreNormalizado = nombre.trim().toUpperCase();
  return !marcasExistentes.some(
    (m) => m.nombre.trim().toUpperCase() === nombreNormalizado
  );
}
