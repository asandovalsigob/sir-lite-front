export interface IEstadoBase {
  nombreEstado: string;
  claveEstado: string;
  abreviatura: string;
  activo: boolean;
}

export type ICreateEstado = IEstadoBase;

export type IUpdateEstado = Partial<Omit<IEstadoBase, 'claveEstado'>>;

export interface IGetEstadoResponse extends IEstadoBase {
  idEstado: number;
  fechaRegistro: string;
}
