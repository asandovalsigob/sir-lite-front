export interface IYardaBase {
  nombre: string;
  direccion: string;
  telefono: string;
  encargado: string;
  capacidadMaxima: number;
  tarifaDiaria: number;
  activo: boolean;
}

export interface ICreateYarda extends IYardaBase {
  idUsuarioCreacion: number;
}

export type IUpdateYarda = Partial<Omit<IYardaBase, "idUsuarioCreacion">> & {
  idUsuarioUltimaActualizacion: number;
};

export interface IGetYardaResponse extends IYardaBase {
  idYarda: number;
  codigo: string;
  tarifaDiaria: number;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
}
