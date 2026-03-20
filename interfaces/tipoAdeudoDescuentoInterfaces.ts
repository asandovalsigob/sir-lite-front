// Condiciones especiales para aplicación de descuentos
export interface ICondicionesEspeciales {
  dias_desde_infraccion?: number;
  hora_limite?: string;
  monto_minimo?: number;
}

// Parámetros específicos para configuración
export interface IParametrosEspecificos {
  mensaje_cajero?: string;
  notificar_contribuyente?: boolean;
  enviar_recordatorio?: boolean;
}

// Base para crear relación
export interface ITipoAdeudoDescuentoBase {
  idTipoAdeudo: number;
  idDescuento: number;
  aplicaAutomaticamente?: boolean;
  prioridadEspecifica?: number;
  condicionesEspeciales?: ICondicionesEspeciales;
  parametrosEspecificos?: IParametrosEspecificos;
  activo?: boolean;
}

// Para crear
export interface ICreateTipoAdeudoDescuento extends ITipoAdeudoDescuentoBase {
  idUsuarioConfiguracion: number;
}

// Para actualizar
export interface IUpdateTipoAdeudoDescuento extends Partial<Omit<ITipoAdeudoDescuentoBase, 'idTipoAdeudo' | 'idDescuento'>> {
  idUsuarioUltimaActualizacion?: number;
}

// Respuesta del GET
export interface ITipoAdeudoDescuentoRelacionado {
  idTipoAdeudo: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  clasificacionIngreso?: string;
}

export interface IDescuentoRelacionado {
  idDescuento: number;
  codigo: string;
  nombre: string;
  tipoDescuento: string;
  tipoCalculo?: string;
  valor: string;
}

export interface IGetTipoAdeudoDescuentoResponse extends ITipoAdeudoDescuentoBase {
  idTipoAdeudoDescuento: number;
  fechaConfiguracion: string;
  fechaActualizacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioConfiguracion: number;
  idUsuarioActualizacion: number | null;
  idUsuarioUltimaActualizacion: number | null;
  tipos_adeudo?: ITipoAdeudoDescuentoRelacionado;
  descuentos?: IDescuentoRelacionado;
}
