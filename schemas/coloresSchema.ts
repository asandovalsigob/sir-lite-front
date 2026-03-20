import { z } from "zod";

/**
 * Schema para validación de Colores de Vehículos
 */

// Validación para código hexadecimal: debe ser #RRGGBB
const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;

export const createColorSchema = z.object({
  nombre: z
    .string()
    .min(1, "El nombre del color es requerido")
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100, "El nombre no puede exceder 100 caracteres")
    .transform((val) => val.trim()),
  codigoHex: z
    .string()
    .regex(hexColorRegex, "El código hexadecimal debe tener el formato #RRGGBB (ej: #FF0000)"),
});

export const updateColorSchema = createColorSchema.partial();

export type CreateColorFormData = z.infer<typeof createColorSchema>;
export type UpdateColorFormData = z.infer<typeof updateColorSchema>;

/**
 * Validación adicional para evitar duplicados (case-insensitive)
 * Usar en el modal cuando se valide contra lista existente
 */
export function validarColorNoDuplicado(
  nombre: string,
  coloresExistentes: { nombre: string }[]
): boolean {
  const nombreNormalizado = nombre.trim().toUpperCase();
  return !coloresExistentes.some(
    (c) => c.nombre.trim().toUpperCase() === nombreNormalizado
  );
}
