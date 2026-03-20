export interface IMetodoPagoBase {
  nombre: string;
  descripcion: string;
  requiereValidacion: boolean;
  requiereReferencia: boolean;
  procesamiento: string;
  activo: boolean;
}

export type ICreateMetodoPago = IMetodoPagoBase;

export type IUpdateMetodoPago = Partial<IMetodoPagoBase>;

export interface IGetMetodoPagoResponse extends IMetodoPagoBase {
  idMetodoPago: number;
  codigo: string;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
}
