export interface IGetRetiroResponse {
  idRetiro: number;
  idInfraccion: number;
  folioRetiro: string;
  idFundamentoLegal: number;
  idObjetoRetiro: number;
  fechaRetiro: string;
  idOficialRetiro: number;
  idYarda?: number | null;
  idGrua?: number | null;
  fechaIngresoYarda?: string | null;
  numeroGuiaGrua?: string | null;
  inventarioBienes: string;
  estadoBienes?: string | null;
  observacionesRetiro?: string | null;
  nombreResponsableVehiculo?: string | null;
  firmaResponsable?: string | null;
  nombreTestigo1?: string | null;
  firmaTestigo1?: string | null;
  nombreTestigo2?: string | null;
  firmaTestigo2?: string | null;
  idEstadoRetiro: number;
  estadoRetiro: string;
  fechaLiberacion?: string | null;
  montoLiberacion?: number | null;
  fechaRegistro: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion?: number | null;
  infracciones?: {
    folio: string;
    fechaHora: string;
    idEstado?: number;
  };
  estados_retiro?: {
    codigo: string;
    nombre: string;
    descripcion?: string;
  };
  fundamentos_legales?: {
    idFundamento: number;
    codigo: string;
    nombre: string;
    descripcion?: string | null;
    articuloCompleto?: string | null;
    tipoFundamento?: string | null;
    activo?: boolean;
    fechaCreacion?: string;
    fechaUltimaActualizacion?: string;
    idUsuarioCreacion?: number;
    idUsuarioUltimaActualizacion?: number | null;
  };
  objetos_retiro?: {
    idObjetoRetiro: number;
    codigo: string;
    nombre: string;
    descripcion?: string | null;
    requiereInventario?: boolean;
    requiereYarda?: boolean;
    requiereGrua?: boolean;
    activo?: boolean;
    fechaCreacion?: string;
    fechaUltimaActualizacion?: string;
    idUsuarioCreacion?: number;
    idUsuarioUltimaActualizacion?: number | null;
  };
  oficial_retiro?: {
    idOficial: number;
    numeroOficial: string;
    nombre: string;
    apellidoPaterno: string;
    apellidoMaterno?: string;
  };
  yardas?: {
    idYarda?: number;
    nombre?: string;
  } | null;
  gruas?: {
    idGrua?: number;
    nombre?: string;
  } | null;
}

export interface ICreateRetiro {
  folioRetiro: string;
  idInfraccion: number;
  idObjetoRetiro: number;
  idFundamentoLegal: number;
  fechaRetiro: string;
  idOficialRetiro: number;
  estadoBienes: string;
  inventarioBienes: string;
  observacionesRetiro: string;
  idYarda?: number | null;
  fechaIngresoYarda?: string | null;
  idGrua?: number | null;
  numeroGuiaGrua?: string | null;
  nombreResponsableVehiculo?: string | null;
  idUsuarioCreacion: number;
}

export interface IUpdateRetiro {
  folioRetiro?: string;
  idInfraccion?: number;
  idObjetoRetiro?: number;
  idFundamentoLegal?: number;
  fechaRetiro?: string;
  idOficialRetiro?: number;
  estadoBienes?: string;
  inventarioBienes?: string;
  observacionesRetiro?: string;
  idYarda?: number | null;
  fechaIngresoYarda?: string | null;
  idGrua?: number | null;
  numeroGuiaGrua?: string | null;
  nombreResponsableVehiculo?: string | null;
  idEstadoRetiro?: number;
  idUsuarioCreacion: number;
}
