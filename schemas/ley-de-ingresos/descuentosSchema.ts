import { z } from 'zod';

const tipoDescuentoEnum = z.enum([
  'pronto_pago',
  'adulto_mayor',
  'discapacidad',
  'estudiante',
  'manual',
]);

const tipoCalculoEnum = z.enum(['porcentaje', 'monto_fijo', 'uma_fija']);

const numberFromInput = (min?: number) =>
  z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? undefined : Number(v)),
    min !== undefined ? z.number().min(min) : z.number()
  );

const optionalNumberFromInput = (min?: number) =>
  z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    min !== undefined ? z.number().min(min).nullable() : z.number().nullable()
  );

export const descuentoSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido'),
  descripcion: z.string().min(1, 'La descripción es requerida'),
  tipoDescuento: tipoDescuentoEnum,
  tipoCalculo: tipoCalculoEnum,
  valor: numberFromInput(0),
  valorMaximo: optionalNumberFromInput(0),
  valorMinimo: optionalNumberFromInput(0),
  diasAplicacion: optionalNumberFromInput(0),
  aplicableAutomaticamente: z.boolean(),
  aplicableManualmente: z.boolean(),
  acumulableConOtros: z.boolean(),
  prioridadAplicacion: numberFromInput(1),
  requiereValidacion: z.boolean(),
  requiereDocumentacion: z.boolean(),
  requiereAutorizacion: z.boolean(),
  nivelAutorizacionRequerido: optionalNumberFromInput(1),
  fechaInicioVigencia: z.string().optional().nullable(),
  fechaFinVigencia: z.string().optional().nullable(),
  activo: z.boolean(),
});

export const descuentoEditSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido').optional(),
  descripcion: z.string().min(1, 'La descripción es requerida').optional(),
  tipoDescuento: tipoDescuentoEnum.optional(),
  tipoCalculo: tipoCalculoEnum.optional(),
  valor: numberFromInput(0).optional(),
  valorMaximo: optionalNumberFromInput(0).optional(),
  valorMinimo: optionalNumberFromInput(0).optional(),
  diasAplicacion: optionalNumberFromInput(0).optional(),
  aplicableAutomaticamente: z.boolean().optional(),
  aplicableManualmente: z.boolean().optional(),
  acumulableConOtros: z.boolean().optional(),
  prioridadAplicacion: numberFromInput(1).optional(),
  requiereValidacion: z.boolean().optional(),
  requiereDocumentacion: z.boolean().optional(),
  requiereAutorizacion: z.boolean().optional(),
  nivelAutorizacionRequerido: optionalNumberFromInput(1).optional(),
  fechaInicioVigencia: z.string().optional().nullable(),
  fechaFinVigencia: z.string().optional().nullable(),
  activo: z.boolean().optional(),
});

export type DescuentoFormData = z.infer<typeof descuentoSchema>;
export type DescuentoEditFormData = z.infer<typeof descuentoEditSchema>;
