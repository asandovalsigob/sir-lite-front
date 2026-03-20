export interface IValorUmaBase {
  anio: number;
  valorDiario: number;
  valorMensual: number;
  valorAnual: number;
  fechaVigencia: string;
  esVigente: boolean;
  diarioOficial: string;
  fechaPublicacionDOF: string;
}

export interface ICreateValorUma extends IValorUmaBase {
  idUsuarioCreacion: number;
}

export type IUpdateValorUma = Partial<IValorUmaBase> & {
  idUsuarioUltimaActualizacion: number;
};

export interface IGetValorUmaResponse extends IValorUmaBase {
  idValorUma: number;
  fechaRegistro: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion?: number;
  idUsuarioUltimaActualizacion?: number | null;
}
