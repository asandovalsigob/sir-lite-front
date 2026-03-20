import { z } from "zod";

// Schemas para campos anidados
export const condicionesEspecialesSchema = z
  .object({
    dias_desde_infraccion: z.number().optional(),
    hora_limite: z.string().optional(),
    monto_minimo: z.number().optional(),
  })
  .optional();

export const parametrosEspecificosSchema = z
  .object({
    mensaje_cajero: z.string().optional(),
    notificar_contribuyente: z.boolean().optional(),
    enviar_recordatorio: z.boolean().optional(),
  })
  .optional();

// Schema para crear
export const createTipoAdeudoDescuentoSchema = z.object({
  idTipoAdeudo: z.number().int().positive("Tipo de Adeudo es requerido"),
  idDescuento: z.number().int().positive("Descuento es requerido"),
  aplicaAutomaticamente: z.boolean().optional(),
  prioridadEspecifica: z.number().int().min(0).optional(),
  condicionesEspeciales: condicionesEspecialesSchema,
  parametrosEspecificos: parametrosEspecificosSchema,
  activo: z.boolean().optional(),
});

// Schema para actualizar (todos los campos son opcionales)
export const updateTipoAdeudoDescuentoSchema = z.object({
  aplicaAutomaticamente: z.boolean().optional(),
  prioridadEspecifica: z.number().int().min(0).optional(),
  condicionesEspeciales: condicionesEspecialesSchema,
  parametrosEspecificos: parametrosEspecificosSchema,
  activo: z.boolean().optional(),
});

// Types exportados
export type CreateTipoAdeudoDescuentoFormData = z.infer<typeof createTipoAdeudoDescuentoSchema>;
export type UpdateTipoAdeudoDescuentoFormData = z.infer<typeof updateTipoAdeudoDescuentoSchema>;
