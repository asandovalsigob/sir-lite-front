export interface IEstadoRetiroBase {
  codigo: string;
  nombre: string;
  descripcion: string;
  activo: boolean;
}

export interface IGetEstadoRetiroResponse extends IEstadoRetiroBase {
  idEstadoRetiro: number;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
}

export type ICreateEstadoRetiro = IEstadoRetiroBase & {
  idUsuarioCreacion: number;
};

export type IUpdateEstadoRetiro = Partial<IEstadoRetiroBase> & {
  idUsuarioUltimaActualizacion: number;
};
