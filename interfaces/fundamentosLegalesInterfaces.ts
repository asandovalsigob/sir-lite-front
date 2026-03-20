export interface IFundamentoLegalBase {
  codigo: string;
  nombre: string;
  descripcion: string;
  articuloCompleto: string;
  tipoFundamento: string;
}

export interface ICreateFundamentoLegal extends IFundamentoLegalBase {
}

export type IUpdateFundamentoLegal = Partial<IFundamentoLegalBase & {
  activo?: boolean;
}>;

export interface IGetFundamentoLegalResponse extends IFundamentoLegalBase {
  idFundamento: number;
  activo: boolean;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
}
