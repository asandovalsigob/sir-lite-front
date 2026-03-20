export interface ICanalRegistroBase {
  codigo: string;
  nombre: string;
  descripcion?: string;
  tipoCanal?: string;
  requiereSincronizacion?: boolean;
  activo?: boolean;
}

export type ICreateCanalRegistro = ICanalRegistroBase;

export type IUpdateCanalRegistro = Partial<ICanalRegistroBase> & {
  id_usuario_ultima_actualizacion?: number;
};

export interface IGetCanalRegistroResponse extends ICanalRegistroBase {
  idCanalRegistro: number;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
  infracciones?: unknown[];
}
