import { z } from "zod";

export const createPagoSchema = z.object({
  folioPago: z.string().min(1, "El folio de pago es requerido"),
  idMetodoPago: z.number().int().positive("Seleccione un método de pago válido"),
  idCaja: z.number().int().positive("Seleccione una caja válida"),
  idTerminal: z.number().int().positive("Seleccione una terminal válida"),
  idContribuyente: z.number().int().positive("Seleccione un contribuyente válido"),
  idTipoAdeudo: z.number().int().positive("Seleccione un tipo de adeudo válido"),
  subtotal: z.number().min(0, "El subtotal debe ser mayor o igual a 0"),
  descuentos: z.number().min(0, "Los descuentos deben ser mayores o iguales a 0"),
  recargos: z.number().min(0, "Los recargos deben ser mayores o iguales a 0"),
  total: z.number().min(0, "El total debe ser mayor o igual a 0"),
  fechaPago: z.string().min(1, "La fecha de pago es requerida"),
  referenciaPago: z.string().min(1, "La referencia de pago es requerida"),
  claveCobro: z.string().min(1, "La clave de cobro es requerida"),
  detalleRespuestaPago: z.object({
    banco: z.string().optional(),
    tarjeta: z.string().optional(),
    autorizacion: z.string().optional(),
  }).optional(),
  observaciones: z.string().optional(),
  idUsuarioCajero: z.number().int().positive().optional(),
  estadoPago: z.string().optional().default("procesado"),
});

export const updatePagoSchema = createPagoSchema.partial();

export type CreatePagoFormData = z.infer<typeof createPagoSchema>;
export type UpdatePagoFormData = z.infer<typeof updatePagoSchema>;
