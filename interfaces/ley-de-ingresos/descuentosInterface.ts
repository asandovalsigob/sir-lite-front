export type TipoDescuento =
  | "pronto_pago"
  | "adulto_mayor"
  | "discapacidad"
  | "estudiante"
  | "manual";

export type TipoCalculo = "porcentaje" | "monto_fijo" | "uma_fija";

export interface IDescuentoBase {
  nombre: string;
  descripcion: string;
  tipoDescuento: TipoDescuento;
  tipoCalculo: TipoCalculo;
  valor: number;
  valorMaximo?: number | null;
  valorMinimo?: number | null;
  diasAplicacion?: number | null;
  aplicableAutomaticamente: boolean;
  aplicableManualmente: boolean;
  acumulableConOtros: boolean;
  prioridadAplicacion: number;
  requiereValidacion: boolean;
  requiereDocumentacion: boolean;
  requiereAutorizacion: boolean;
  nivelAutorizacionRequerido?: number | null;
  fechaInicioVigencia?: string | null;
  fechaFinVigencia?: string | null;
  activo: boolean;
}

export type ICreateDescuento = IDescuentoBase;

export type IUpdateDescuento = Partial<IDescuentoBase>;

export interface IGetDescuentoResponse extends IDescuentoBase {
  idDescuento: number;
  codigo: string;
  fechaCreacion: string;
  fechaActualizacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioActualizacion: number | null;
  idUsuarioUltimaActualizacion: number | null;
}
