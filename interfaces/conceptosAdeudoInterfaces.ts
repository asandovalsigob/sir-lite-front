export interface IConceptoAdeudoBase {
  idTipoAdeudo: number;
  idLeyIngresos: number;
  idArticuloLey: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  periodoVigencia: number;
  tipoCalculo: string;
  montoFijo?: number | null;
  porcentaje?: number | null;
  montoMinimo?: number | null;
  montoMaximo?: number | null;
  unidadMedida?: string | null;
  tarifaPorUnidad?: number | null;
  diasPrescripcion?: number;
  porcentajeRecargos?: number;
  idFundamentoLegal: number;
  // Campos para UMA (Unit of Measurement and Actualization)
  umaMinimo?: number | null;
  umaMaximo?: number | null;
  es_capturable?: boolean;
}

export interface ICreateConceptoAdeudo extends IConceptoAdeudoBase {
  idUsuarioCreacion: number;
}

export type IUpdateConceptoAdeudo = Partial<IConceptoAdeudoBase & {
  vigente?: boolean;
  idUsuarioUltimaActualizacion: number;
}>;

export interface ITipoAdeudoRef {
  codigo: string;
  nombre: string;
  clasificacionIngreso?: string;
}

export interface ILeyIngresosRef {
  anioVigencia: number;
  numeroLey: string;
  esVigente?: boolean;
}

export interface IArticuloLeyRef {
  numeroArticulo: string;
  fraccion: string;
  titulo: string;
}

export interface IFundamentoLegalRef {
  codigo: string;
  nombre: string;
  tipoFundamento?: string;
}

export interface ICountConceptos {
  adeudo_conceptos: number;
  infraccion_conceptos: number;
  concepto_descuento: number;
  configuracion_reincidencias: number;
}

export interface IGetConceptoAdeudoResponse extends IConceptoAdeudoBase {
  idConcepto: number;
  vigente: boolean;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
  tipos_adeudo?: ITipoAdeudoRef;
  ley_ingresos?: ILeyIngresosRef;
  articulos_ley_ingresos?: IArticuloLeyRef;
  fundamentos_legales?: IFundamentoLegalRef;
  valores_uma?: unknown;
  _count?: ICountConceptos;
}
