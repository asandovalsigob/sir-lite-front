
// INTERFACES PARA INFRACCIONES


// Tipo de Infracción (Catálogo)
export interface TipoInfraccion {
  idTipoInfraccion: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  requiereVehiculo: boolean; // true = vehicular, false = peatonal/directa
  umas: number; // Unidades de Medida y Actualización
  activo: boolean;
  fechaCreacion: Date;
  fechaUltimaActualizacion?: Date;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion?: number;
}

// Dirección de Infracción
export interface DireccionInfraccion {
  idDireccionInfraccion?: number;
  calle?: string;
  numeroExterior?: string;
  colonia?: string;
  municipio?: string;
  estado?: string;
  codigoPostal?: string;
  entreCalle1?: string;
  entreCalle2?: string;
  referencias?: string;
  latitud: number; // OBLIGATORIO
  longitud: number; // OBLIGATORIO
  fechaRegistro?: Date;
  fechaUltimaActualizacion?: Date;
  idUsuarioCreacion?: number;
  idUsuarioUltimaActualizacion?: number;
}

// Vehículo de Infracción (capturado manualmente)
export interface VehiculoInfraccion {
  idVehiculoInfraccion?: number;
  placaCapturada?: string;
  marcaCapturada?: string;
  submarcaCapturada?: string;
  modeloCapturado?: string;
  anioCapturado?: number;
  colorCapturado?: string;
  tipoVehiculoCapturado?: string;
  estadoNormalizacion?: 'pendiente' | 'normalizado' | 'sin_coincidencia';
  fechaRegistro?: Date;
  fechaUltimaActualizacion?: Date;
  idUsuarioCreacion?: number;
  idUsuarioUltimaActualizacion?: number;
}

// Infractor No Registrado (para infracciones directas)
export interface InfractorNoRegistrado {
  idInfractorNoRegistrado?: number;
  nombre: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  curp?: string;
  rfc?: string;
  telefono?: string;
  email?: string;
  fechaNacimiento?: Date;
  genero?: string;
  nacionalidad?: string;
  observaciones?: string;
  fechaRegistro?: Date;
  fechaUltimaActualizacion?: Date;
  idUsuarioCreacion?: number;
  idUsuarioUltimaActualizacion?: number;
}

// Oficial (Catálogo)
export interface Oficial {
  idOficial: number;
  numeroPlaca: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno?: string;
  rango?: string;
  zona?: string;
  turno?: string;
  activo: boolean;
}

// Patrulla (Catálogo)
export interface Patrulla {
  idPatrulla: number;
  numeroEconomico: string;
  placas: string;
  marca?: string;
  modelo?: string;
  anio?: number;
  zona?: string;
  activo: boolean;
}

// Canal de Registro (Catálogo)
export interface CanalRegistro {
  idCanalRegistro: number;
  nombre: string;
  descripcion?: string;
}

// Estado de Adeudo (Catálogo)
export interface EstadoAdeudo {
  idEstado: number;
  nombre: string;
  descripcion?: string;
  color?: string;
  icono?: string;
}

// Concepto de Adeudo (Catálogo)
export interface ConceptoAdeudo {
  idConcepto: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  montoUMA: number;
  activo: boolean;
}

// Infracción Concepto (Relación N:M)
export interface InfraccionConcepto {
  idInfraccionConcepto?: number;
  idInfraccion: number;
  idConcepto: number;
  umaAplicada: number;
  observaciones?: string;
  fechaAplicacion?: Date;
  fechaUltimaActualizacion?: Date;
  idUsuarioCreacion?: number;
  idUsuarioUltimaActualizacion?: number;
}

// INFRACCIÓN PRINCIPAL
export interface Infraccion {
  idInfraccion?: number;
  folio: string;
  folioBoleta?: string;
  
  // Infractor (uno de los dos debe estar presente)
  idContribuyente?: number;
  idInfractorNoRegistrado?: number;
  
  // Tipo de infracción
  idTipoInfraccion: number;
  
  // Vehículos (según tipo de infractor)
  idVehiculoOficial?: number; // Si es contribuyente
  idVehiculoInfraccion?: number; // Si es no registrado
  
  // Fecha y ubicación
  fechaHora: Date;
  idDireccionInfraccion: number;
  
  // Personal involucrado
  idOficial: number;
  idPatrulla?: number;
  
  // Registro y sincronización
  idCanalRegistro: number; // Siempre "web"
  idTerminal?: number; // No se usa
  fechaSincronizacion?: Date; // No se usa
  estadoSincronizacion?: string; // No se usa
  
  // Mal comportamiento
  tieneMalComportamiento: boolean;
  motivoMalComportamiento?: string;
  fechaMalComportamiento?: Date;
  idUsuarioMalComportamiento?: number;
  
  // Estado
  idEstado: number;
  
  // Cancelación
  motivoCancelacion?: number;
  fechaCancelacion?: Date;
  idUsuarioCancelo?: number;
  
  // Documentos
  actaPDF?: string;
  
  // Información adicional
  observaciones?: string;
  // Monto de la infracción (puede venir como string desde el API)
  montoInfraccion?: number | string;
  
  // Auditoría
  fechaRegistro?: Date;
  fechaUltimaActualizacion?: Date;
  idUsuarioCreacion?: number;
  idUsuarioUltimaActualizacion?: number;
  
  // Relaciones (para display)
  tipoInfraccion?: TipoInfraccion;
  direccionInfraccion?: DireccionInfraccion;
  vehiculoInfraccion?: VehiculoInfraccion;
  infractorNoRegistrado?: InfractorNoRegistrado;
  oficial?: Oficial;
  patrulla?: Patrulla;
  estadoAdeudo?: EstadoAdeudo;
  conceptos?: InfraccionConcepto[];
  // Relaciones devueltas por el API (nombres en plural según la respuesta)
  contribuyentes?: { idContribuyente?: string; nombre?: string; rfc?: string } | null;
  infractores_no_registrados?: { idInfractorNoRegistrado?: string; nombre?: string; nombreCompleto?: string } | null;
}


// INTERFACES PARA FORMULARIOS


// Datos para cada infracción específica (adaptado al payload)
export interface InfraccionEspecifica {
  folio: string;
  id_tipo_infraccion: number;
  tipoInfraccion?: TipoInfraccion; // Solo para display
  descripcion: string;
  observaciones: string;
}

// Datos del formulario multi-paso simplificado
export interface FormularioInfraccionData {
  // Paso 1: Infracciones múltiples
  infracciones: InfraccionEspecifica[];
  
  // Paso 2: Infractor
  tipoInfractor: 'contribuyente' | 'noRegistrado';
  contribuyente?: {
    idContribuyente: number;
    nombre: string;
  };
  infractorNoRegistrado?: Partial<InfractorNoRegistrado>;
  
  // Paso 3: Vehículo (si aplica) - para display solamente
  vehiculoOficial?: {
    idVehiculoOficial: number;
    placas: string;
    marca: string;
    modelo: string;
    anio: number;
    color: string;
  };
  vehiculoInfraccion?: Partial<VehiculoInfraccion>;
  
  // Paso 4: Ubicación
  ubicacion: string; // Campo simple para la dirección
  direccionInfraccion?: Partial<DireccionInfraccion>; // Para coordenadas
  
  // Paso 5: Personal (no se incluye en el payload pero necesario para el flujo)
  oficial?: Oficial;
  patrulla?: Patrulla;
  
  // Campos obsoletos (mantenidos para compatibilidad)
  tipoInfraccion?: TipoInfraccion;
  conceptos: ConceptoAdeudo[];
  tieneMalComportamiento: boolean;
  motivoMalComportamiento?: string;
  actaPDF?: string;
  observaciones?: string;
}

// Estado del formulario multi-paso
export interface FormularioInfraccionState {
  currentStep: number;
  completedSteps: number[];
  data: FormularioInfraccionData;
  isValid: boolean;
  errors: Record<string, string>;
}

// BÚSQUEDA PÚBLICA DE INFRACCIONES (para retiros)
export interface VehiculoInfraccionPublica {
  placaCapturada?: string;
  marcaCapturada?: string;
  submarcaCapturada?: string;
  colorCapturado?: string;
  anioCapturado?: number;
}

export interface DireccionInfraccionPublica {
  calle?: string;
  numeroExterior?: string;
  colonia?: string;
}

export interface TipoInfraccionPublica {
  codigo: string;
  nombre: string;
  descripcion?: string;
}

export interface EstadoAdeudoPublica {
  codigo: string;
  nombre: string;
}

export interface InfraccionPublica {
  idInfraccion?: number;
  folio: string;
  folioBoleta?: string;
  fechaHora: string;
  montoInfraccion: string | number;
  montoConDescuento: string | number | null;
  porcentajeDescuentoAplicado: string;
  fechaLimiteProntoPago: string | null;
  observacionesGenerales?: string;
  tipos_infraccion: TipoInfraccionPublica;
  estados_adeudo: EstadoAdeudoPublica;
  vehiculos_infraccion: VehiculoInfraccionPublica;
  direcciones_infracciones: DireccionInfraccionPublica;
}

export interface ConsultaPublicaInfraccionesResponse {
  infracciones: InfraccionPublica[];
  total: number;
  limitado: boolean;
  criteriosBusqueda: {
    folio?: string;
    folioBoleta?: string;
  };
}

// Input para crear infracción
export interface CreateInfraccionInput {
  // Datos básicos
  idTipoInfraccion: number;
  
  // Infractor
  idContribuyente?: number;
  infractorNoRegistrado?: Omit<InfractorNoRegistrado, 'idInfractorNoRegistrado' | 'fechaRegistro' | 'fechaUltimaActualizacion'>;
  
  // Vehículo
  idVehiculoOficial?: number;
  vehiculoInfraccion?: Omit<VehiculoInfraccion, 'idVehiculoInfraccion' | 'fechaRegistro' | 'fechaUltimaActualizacion'>;
  
  // Ubicación
  direccionInfraccion: Omit<DireccionInfraccion, 'idDireccionInfraccion' | 'fechaRegistro' | 'fechaUltimaActualizacion'>;
  
  // Personal
  idOficial: number;
  idPatrulla?: number;
  
  // Conceptos
  conceptos: number[]; // Array de idConcepto
  
  // Mal comportamiento
  tieneMalComportamiento: boolean;
  motivoMalComportamiento?: string;
  
  // Otros
  observaciones?: string;
  actaPDF?: string;
}
