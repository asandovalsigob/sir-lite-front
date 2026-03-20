import { z } from 'zod';

export const conceptoAdeudoSchema = z.object({
  idTipoAdeudo: z.number().min(1, 'Debe seleccionar un tipo de adeudo'),
  idLeyIngresos: z.number().min(1, 'Debe seleccionar una ley de ingresos'),
  idArticuloLey: z.number().min(1, 'Debe seleccionar un artículo de ley'),
  codigo: z.string().min(1, 'El código es requerido'),
  nombre: z.string().min(1, 'El nombre es requerido'),
  descripcion: z.string().optional(),
  periodoVigencia: z.number().int().min(1900).max(2100, 'Año inválido'),
  tipoCalculo: z.string().min(1, 'El tipo de cálculo es requerido'),
  montoFijo: z.number().optional().nullable(),
  porcentaje: z.number().optional().nullable(),
  montoMinimo: z.number().optional().nullable(),
  montoMaximo: z.number().optional().nullable(),
  unidadMedida: z.string().optional().nullable(),
  tarifaPorUnidad: z.number().optional().nullable(),
  diasPrescripcion: z.number().int().optional(),
  porcentajeRecargos: z.number().optional(),
  idFundamentoLegal: z.number().min(1, 'Debe seleccionar un fundamento legal'),
  // Campos de UMA
  umaMinimo: z.number().optional().nullable(),
  umaMaximo: z.number().optional().nullable(),
  es_capturable: z.boolean().optional(),
});

export const conceptoAdeudoEditSchema = conceptoAdeudoSchema.extend({
  vigente: z.boolean().optional(),
});

export type ConceptoAdeudoFormData = z.infer<typeof conceptoAdeudoSchema>;
export type ConceptoAdeudoEditFormData = z.infer<typeof conceptoAdeudoEditSchema>;
