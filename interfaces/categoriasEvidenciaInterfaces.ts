export interface IGetCategoriaEvidenciaResponse {
  idCategoriaEvidencia: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  esPublico: boolean;
  activo: boolean;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
}

export interface ICreateCategoriaEvidencia {
  codigo: string;
  nombre: string;
  descripcion: string;
  esPublico: boolean;
}

export interface IUpdateCategoriaEvidencia {
  nombre?: string;
  descripcion?: string;
  esPublico?: boolean;
  activo?: boolean;
}
