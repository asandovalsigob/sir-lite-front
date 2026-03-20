export interface IGetPagoResponse {
  idPago: number;
  folioPago: string;
  idMetodoPago: number;
  idCaja: number;
  idTerminal: number;
  idContribuyente: number;
  idTipoAdeudo: number;
  subtotal: string;
  descuentos: string;
  recargos: string;
  total: string;
  fechaPago: string;
  referenciaPago: string;
  claveCobro: string;
  detalleRespuestaPago: {
    banco?: string;
    tarjeta?: string;
    autorizacion?: string;
  };
  observaciones: string;
  idUsuarioCajero?: number;
  estadoPago: string;
  fechaCancelacion: string | null;
  motivoCancelacion: string | null;
  idUsuarioCancelo: number | null;
  fechaUltimaActualizacion: string;
  idUsuarioUltimaActualizacion: number;
  metodos_pago: {
    codigo: string;
    nombre: string;
  };
  cajas: {
    codigo: string;
    nombre: string;
  };
  terminales: {
    codigo: string;
    nombre: string;
  };
  contribuyentes: {
    nombre: string;
    apellidoPaterno: string;
    apellidoMaterno: string | null;
    razonSocial: string | null;
    rfc: string;
  };
  tipos_adeudo: {
    codigo: string;
    nombre: string;
  };
  detalles_pago?: unknown[];
}

export interface ICreatePago {
  folioPago: string;
  idMetodoPago: number;
  idCaja: number;
  idTerminal: number;
  idContribuyente: number;
  idTipoAdeudo: number;
  subtotal: number;
  descuentos: number;
  recargos: number;
  total: number;
  fechaPago: string;
  referenciaPago: string;
  claveCobro: string;
  detalleRespuestaPago?: {
    banco?: string;
    tarjeta?: string;
    autorizacion?: string;
  };
  observaciones?: string;
  idUsuarioCajero?: number;
  estadoPago?: string;
}

export type IUpdatePago = Partial<ICreatePago>;
