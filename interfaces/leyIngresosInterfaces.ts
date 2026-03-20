export interface ILeyIngresosBase {
  anioVigencia: number;
  numeroLey: string;
  fechaAprobacion: string;
  fechaPublicacion: string;
  fechaInicioVigencia: string;
  fechaFinVigencia: string;
  numeroGacetaMunicipal: string;
  numeroSesionCabildo: string;
  numeroActaCabildo: string;
  esVigente: boolean;
}

export interface ICreateLeyIngresos extends ILeyIngresosBase {
  idUsuarioCreacion: number;
}

export type IUpdateLeyIngresos = Partial<ILeyIngresosBase & {
  idUsuarioUltimaActualizacion: number;
}>;

export interface IArticuloLey {
  idArticuloLey: number;
  numeroArticulo: string;
  fraccion: string;
  inciso: string;
  titulo: string;
  textoCompleto: string;
}

export interface IGetLeyIngresosResponse extends ILeyIngresosBase {
  idLeyIngresos: number;
  activa: boolean;
  fechaRegistro: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
  articulos_ley_ingresos?: IArticuloLey[];
}
