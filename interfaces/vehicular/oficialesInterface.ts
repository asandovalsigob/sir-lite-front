export interface IOficialBase {
  numeroOficial: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  activo: boolean;
  idUsuario?: number;
}

export type ICreateOficial = IOficialBase;

export type IUpdateOficial = Partial<IOficialBase>;

export interface IGetOficialResponse extends IOficialBase {
  idOficial: number;
  idUsuario?: number;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
  usuario?: {
    id_usuario: number;
    nombre_usuario: string;
    email: string;
    nombre: string;
    apellido_paterno: string;
    apellido_materno: string;
  };
  _count: {
    infracciones: number;
  };
}
