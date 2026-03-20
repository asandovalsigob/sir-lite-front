export interface ITipoInfraccionBase {
  codigo: string;
  nombre: string;
  descripcion: string;
  requiereVehiculo: boolean;
  activo: boolean;
}

export type ICreateTipoInfraccion = ITipoInfraccionBase;

export type IUpdateTipoInfraccion = Partial<ITipoInfraccionBase>;

export interface IGetTipoInfraccionResponse extends ITipoInfraccionBase {
  idTipoInfraccion: number;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
}
