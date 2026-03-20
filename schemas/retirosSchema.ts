import { z } from "zod";

export const createRetiroSchema = z.object({
  folioRetiro: z.string().min(1, "El folio es requerido"),
  idInfraccion: z.number().min(1, "La infracción es requerida"),
  idObjetoRetiro: z.number().min(1, "El tipo de retiro es requerido"),
  // Código del objeto de retiro (ej: "VEHICULOS-MOTO").
  // Se añade para que la validación condicional pueda basarse en el código
  // en lugar de intentar usar el id (number).
  codigoObjetoRetiro: z.string().optional(),
  idFundamentoLegal: z.number().min(1, "El fundamento legal es requerido"),
  fechaRetiro: z.string().min(1, "La fecha del retiro es requerida"),
  idOficialRetiro: z.number().min(1, "El oficial responsable es requerido"),
  estadoBienes: z.string().min(1, "El estado de bienes es requerido"),
  inventarioBienes: z.string().min(1, "El inventario de bienes es requerido"),
  observacionesRetiro: z.string().optional().nullable(),
  idYarda: z.number().optional().nullable(),
  fechaIngresoYarda: z.string().optional().nullable(),
  idGrua: z.number().optional().nullable(),
  numeroGuiaGrua: z.string().optional().nullable(),
  nombreResponsableVehiculo: z.string().optional().nullable(),
  idUsuarioCreacion: z.number().min(1, "El usuario es requerido"),
}).refine(
  (data) => {
    // Ahora la validación condicional se basa en el código del objeto de retiro
    // (ej: "VEHICULOS-MOTO"). Si el código inicia con "VEHICULOS" se requieren
    // los campos asociados a vehículos.
    const codigo = data.codigoObjetoRetiro;
    const esVehiculo = typeof codigo === "string" && codigo.startsWith("VEHICULOS");
    if (esVehiculo) {
      return (
        !!data.idYarda &&
        !!data.fechaIngresoYarda &&
        !!data.numeroGuiaGrua &&
        !!data.nombreResponsableVehiculo
      );
    }
    return true;
  },
  {
    message: "Los campos de yarda, fecha ingreso, número de guía y responsable son requeridos para vehículos",
    path: ["idYarda"],
  }
);

export const updateRetiroSchema = createRetiroSchema.partial();

export type CreateRetiroFormData = z.infer<typeof createRetiroSchema>;
export type UpdateRetiroFormData = z.infer<typeof updateRetiroSchema>;
