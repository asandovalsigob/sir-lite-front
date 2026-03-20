import { z } from 'zod';

export const articuloLeyIngresosSchema = z.object({
  idLeyIngresos: z.number().min(1, 'Debe seleccionar una Ley de Ingresos'),
  numeroArticulo: z.string().min(1, 'El número de artículo es requerido'),
  fraccion: z.string().min(1, 'La fracción es requerida'),
  inciso: z.string().min(1, 'El inciso es requerido'),
  parrafo: z.string().min(1, 'El párrafo es requerido'),
  titulo: z.string().min(1, 'El título es requerido'),
  textoCompleto: z.string().min(10, 'El texto completo debe tener al menos 10 caracteres'),
  activo: z.boolean(),
});

export const articuloLeyIngresosEditSchema = articuloLeyIngresosSchema.partial();

export type ArticuloLeyIngresosFormData = z.infer<typeof articuloLeyIngresosSchema>;
export type ArticuloLeyIngresosEditFormData = z.infer<typeof articuloLeyIngresosEditSchema>;
