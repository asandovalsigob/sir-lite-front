import { z } from "zod";

export const buscarInfraccionSchema = z
  .object({
    folio: z.string(),
    folioBoleta: z.string(),
  })
  .refine((data) => data.folio.trim() || data.folioBoleta.trim(), {
    message: "Debe proporcionar al menos un criterio de búsqueda (folio o folio de boleta)",
    path: ["folio"],
  });

export type BuscarInfraccionFormData = z.infer<typeof buscarInfraccionSchema>;
