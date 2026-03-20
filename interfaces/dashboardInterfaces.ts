// Interfaces para el Dashboard
// Basadas en el endpoint /infracciones/dashboard/stats

// === KPIs ===
export interface DashboardKPIs {
  infraccionesHoy: number;
  ingresosHoy: number;
  oficialesActivos: number;
  totalInfraccionesHoy: number;
}

// === Gráficas ===
export interface InfraccionPorHora {
  hora: string;
  count: number;
  [key: string]: unknown;
}

export interface InfraccionPorDia {
  date: string;
  count: number;
  [key: string]: unknown;
}

export interface InfraccionPorTipo {
  name: string;
  value: number;
  [key: string]: unknown;
}

export interface InfraccionPorOficial {
  nombre: string;
  count: number;
  [key: string]: unknown;
}

// === Estadísticas de Direcciones ===
export interface EstadisticasDirecciones {
  total: number;
  porcentajeConCoordenadas: number;
  sinCoordenadas: number;
}

// === Entidades Relacionadas ===
export interface TipoInfraccionDashboard {
  idTipoInfraccion: number;
  codigo: string;
  nombre: string;
  descripcion: string;
}

export interface ContribuyenteDashboard {
  idContribuyente: number;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  rfc: string;
}

export interface InfractorNoRegistradoDashboard {
  idInfractorNoRegistrado: number;
  nombreCompleto: string;
}

export interface EstadoAdeudoDashboard {
  idEstado: number;
  nombre: string;
  descripcion: string;
}

export interface DireccionDashboard {
  idDireccion: number;
  calle: string | null;
  numeroExterior: string | null;
  colonia: string | null;
  municipio: string | null;
  estado: string | null;
  codigoPostal: string | null;
  entreCalle1: string | null;
  entreCalle2: string | null;
  referencias: string | null;
  latitud: number | null;
  longitud: number | null;
}

export interface OficialDashboard {
  idOficial: number;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  numeroOficial: string;
}

// === Infracción Completa ===
export interface InfraccionDashboard {
  idInfraccion: number;
  folio: string;
  folioBoleta: string;
  fechaHora: string;
  montoInfraccion: number;
  observacionesGenerales: string | null;
  idOficial: number;
  idDireccionInfraccion: number | null;
  idContribuyente: number | null;
  idInfractorNoRegistrado: number | null;
  idTipoInfraccion: number;
  idEstado: number;
  tieneMalComportamiento: boolean;
  motivoMalComportamiento: string | null;
  tipoInfraccion: TipoInfraccionDashboard;
  contribuyentes: ContribuyenteDashboard | null;
  infractores_no_registrados: InfractorNoRegistradoDashboard | null;
  estados_adeudo: EstadoAdeudoDashboard;
  direccion: DireccionDashboard;
  oficial: OficialDashboard;
}

// === Infracción para Mapa ===
export interface InfraccionMapa {
  id: number;
  folio: string;
  fecha: string;
  monto: number;
  tipo: string;
  direccion: DireccionDashboard;
}

// === Respuesta completa del API ===
export interface DashboardStatsData {
  kpis: DashboardKPIs;
  infraccionesPorHora: InfraccionPorHora[];
  infraccionesPorDia: InfraccionPorDia[];
  infraccionesPorTipo: InfraccionPorTipo[];
  infraccionesPorOficial: InfraccionPorOficial[];
  estadisticasDirecciones: EstadisticasDirecciones;
  ultimasInfracciones: InfraccionDashboard[];
  infraccionesParaMapa: InfraccionMapa[];
}
