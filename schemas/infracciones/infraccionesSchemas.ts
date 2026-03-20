import z from "zod";

// =============== SCHEMA DE VALIDACIÓN ====================
// Schema alineado con la estructura del JSON del POST
// IMPORTANTE: Solo los campos de la SECCIÓN 1 (Formato) son obligatorios antes de crear
// Los demás campos son opcionales para permitir guardado parcial
export const infraccionSchema = z
  .object({
    // ============ CAMPOS PRINCIPALES DEL POST ============
    // SECCIÓN 1 - FORMATO (REQUERIDOS)
    fechaHora: z.string().min(1, "La fecha y hora son requeridas"),
    folioBoleta: z.string().min(1, "El folio de boleta es requerido"),
    pruebaAlcoholemia: z.boolean().default(false),
    resultadoPruebaAlcoholemia: z.string().nullable().optional(),
    idTipoInfraccion: z
      .number()
      .min(1, "Debe seleccionar un tipo de infracción"),
    idEstado: z.number(),
    idCanalRegistro: z.number(),
    idOficial: z.number().min(1, "Debe seleccionar un oficial"),
    idPatrulla: z.number().min(1, "Debe seleccionar una patrulla"),

    // SECCIÓN 2 - INFRACTOR (OPCIONAL para guardado parcial)
    tipoInfractor: z.enum(["contribuyente", "noRegistrado"]),
    idContribuyente: z.number().nullable().optional(),
    idInfractorNoRegistrado: z.number().nullable().optional(),

    // SECCIÓN 3 - VEHÍCULO (OPCIONAL para guardado parcial)
    idVehiculoInfraccion: z.number().nullable().optional(),

    // SECCIÓN 4 - UBICACIÓN (OPCIONAL para guardado parcial)
    idDireccionInfraccion: z.number().nullable().optional(),

    // SECCIÓN 5 - CONCEPTO (OPCIONAL para guardado parcial)
    montoInfraccion: z.number().optional(),
    observacionesGenerales: z.string().optional(),
    observacionesInfraccion: z.string().optional(),
    montoConDescuento: z.number().min(0).optional(),
    idUsuarioCreacion: z.number().nullable().optional(),

    // ============ CAMPOS AUXILIARES (NO SE ENVÍAN EN EL POST) ============
    requiereVehiculo: z.boolean().optional(),
    tipoMulta: z.string().optional(),
    activeTab: z.string().optional(),

    // Datos de display del infractor
    contribuyenteNombre: z.string().optional(),
    infractorNombre: z.string().optional(),
    infractorApellidoPaterno: z.string().optional(),
    infractorApellidoMaterno: z.string().optional(),
    infractorCURP: z.string().optional(),
    infractorTelefono: z.string().optional(),
    infractorCorreo: z.string().optional(),
    infractorFechaNacimiento: z.string().optional(),
    infractorGenero: z.string().optional(),
    infractorTipoIdentificacion: z.string().optional(),
    infractorNumeroIdentificacion: z.string().optional(),
    infractorObservaciones: z.string().optional(),

    // Datos de display de ubicación
    ubicacionTexto: z.string().optional(),
    latitud: z.number().optional(),
    longitud: z.number().optional(),
    calle: z.string().optional(),
    numeroExterior: z.string().optional(),
    numeroInterior: z.string().optional(),
    entreCalle1: z.string().optional(),
    entreCalle2: z.string().optional(),
    colonia: z.string().optional(),
    municipio: z.string().optional(),
    estado: z.string().optional(),
    codigoPostal: z.string().optional(),
    referencias: z.string().optional(),

    // Datos de display de personal
    oficialNombre: z.string().optional(),
    oficialNumeroPlaca: z.string().optional(),
    patrullaNumero: z.string().optional(),

    // Datos de display de vehículo
    tipoVehiculo: z.enum(["patron", "noRegistrado"]).optional(),
    tipoIdentificacion: z.enum(["placas", "sin_placas", "permiso_provisional", "permiso_menores_edad", "placas_americanas"]).optional(),
    vehiculoId: z.union([z.number(), z.string()]).optional().nullable(),
    vehiculoPlacas: z.string().optional(),
    vehiculoMarca: z.string().optional(),
    vehiculoSubmarca: z.string().optional(),
    vehiculoModelo: z.string().optional(),
    vehiculoAnio: z.number().optional(),
    vehiculoColor: z.string().optional(),
    vehiculoNumeroPermiso: z.string().optional(),
    vehiculoNumeroEconomico: z.string().optional(),
    vehiculoObservaciones: z.string().optional(),

    // Nuevos campos del modelo de vehículos
    tipoVehiculoCapturado: z.string().optional(),
    vin: z.string().min(1, "El VIN debe tener al menos 1 carácter").max(20, "El VIN no puede exceder 20 caracteres").optional().or(z.literal("")),
    anioPermiso: z.number().optional(),
    lugarExpedicion: z.string().optional(),
    tipoServicio: z.string().optional(),
    usoVehiculoCapturado: z.string().optional(),
    idEstadoExpedicion: z.number().optional(),
    idMarcaNormalizada: z.number().optional(),
    idColorNormalizado: z.number().optional(),

    // Campos dinámicos de identificación
    placaCapturada: z.string().optional(),
    numeroPermiso: z.string().optional(),
    numeroEconomico: z.string().optional(),

    // Persistencia de objetos completos
    selectedPersona: z.any().optional(),
    selectedPersonaSource: z.enum(["contribuyente", "noRegistrado"]).optional(),
    selectedVehicle: z.any().optional(),
    selectedVehicleSource: z.enum(["patron", "noRegistrado"]).optional(),
    selectedColonia: z.any().optional(),
    selectedDireccion: z.any().optional(),
    oficial: z.any().optional(),
    patrulla: z.any().optional(),

    // Conceptos de adeudo
    conceptos: z.array(z.union([z.string(), z.number()])).optional(),

    // UMA Values
    umaValues: z
      .record(
        z.union([z.string(), z.number()]),
        z.object({
          umaAplicada: z.number().or(z.undefined()).optional(),
          usaMinima: z.boolean().optional(),
        })
      )
      .optional(),

    // Mal comportamiento
    tieneMalComportamiento: z.boolean().default(false),
    motivoMalComportamiento: z.string().optional(),

    // Evidencias
    evidencias: z.any().optional(),
  })
  .refine(
    (data) => {
      // observacionesGenerales es obligatorio SOLO si:
      // 1. Estamos en la sección de "concepto" (activeTab === "concepto")
      // 2. Y hay uno o más conceptos seleccionados (conceptos.length > 0)
      if (
        data.activeTab === "concepto" &&
        data.conceptos &&
        data.conceptos.length > 0
      ) {
        return (
          data.observacionesGenerales &&
          data.observacionesGenerales.trim().length > 0
        );
      }
      // En todos los otros casos, es opcional
      return true;
    },
    {
      message:
        "La descripción de los hechos es requerida cuando hay conceptos seleccionados",
      path: ["observacionesGenerales"],
    }
  );
