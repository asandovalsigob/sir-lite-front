export interface IArticuloLeyBase {
  idLeyIngresos: number;
  numeroArticulo: string;
  fraccion: string;
  inciso: string;
  parrafo: string;
  titulo: string;
  textoCompleto: string;
  activo: boolean;
}

export interface ICreateArticuloLey extends IArticuloLeyBase {
  idUsuarioCreacion: number;
}

export type IUpdateArticuloLey = Partial<IArticuloLeyBase & {
  idUsuarioUltimaActualizacion: number;
}>;

export interface ILeyIngresosRef {
  idLeyIngresos: number;
  anioVigencia: number;
  numeroLey: string;
}

export interface IGetArticuloLeyResponse extends IArticuloLeyBase {
  idArticuloLey: number;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
  ley_ingresos?: ILeyIngresosRef;
}
