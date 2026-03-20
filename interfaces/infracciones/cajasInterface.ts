export interface ICajaBase {
  nombre: string;
  ubicacion: string;
  tipoVentanilla: string;
  activa: boolean;
}

export type ICreateCaja = ICajaBase;

export type IUpdateCaja = Partial<ICajaBase>;

export interface IGetCajaResponse extends ICajaBase {
  idCaja: number;
  codigo: string;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
}
