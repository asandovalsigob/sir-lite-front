export interface IUsoVehiculoBase {
  codigo: string;
  nombre: string;
  descripcion: string;
  requierePermisoEspecial: boolean;
  activo: boolean;
}

export type ICreateUsoVehiculo = IUsoVehiculoBase;

export type IUpdateUsoVehiculo = Partial<IUsoVehiculoBase>;

export interface IGetUsoVehiculoResponse extends IUsoVehiculoBase {
  idUsoVehiculo: number;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
}
