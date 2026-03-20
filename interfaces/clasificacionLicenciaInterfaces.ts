export interface IClasificacionLicenciaBase {
  nombre: string;
  descripcion: string;
  activo: boolean;
}

export type ICreateClasificacionLicencia = IClasificacionLicenciaBase;

export type IUpdateClasificacionLicencia = Partial<IClasificacionLicenciaBase>;

export interface IGetClasificacionLicenciaResponse extends IClasificacionLicenciaBase {
  idClasificacionLicencia: number;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
  _count: {
    infractores_no_registrados: number;
  };
}
