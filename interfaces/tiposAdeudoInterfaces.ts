export interface ITipoAdeudoBase {
  nombre: string;
  descripcion: string;
  clasificacionIngreso: string;
  cuentaContable: string;
  permiteDescuentos: boolean;
  permiteReincidencia: boolean;
  requiereVehiculo: boolean;
  requierePropiedad: boolean;
  requiereNegocio: boolean;
  generaRecargos: boolean;
  activo: boolean;
}

export interface ICreateTipoAdeudo extends ITipoAdeudoBase {
  idUsuarioCreacion: number;
}

export type IUpdateTipoAdeudo = Partial<Omit<ITipoAdeudoBase, 'activo'>> & {
  activo?: boolean;
  idUsuarioUltimaActualizacion: number;
};

export interface IGetTipoAdeudoResponse extends ITipoAdeudoBase {
  idTipoAdeudo: number;
  codigo: string;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion?: number;
  idUsuarioUltimaActualizacion?: number | null;
}
