export interface IGetObjetoRetiroResponse {
  idObjetoRetiro: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  requiereInventario: boolean;
  requiereYarda: boolean;
  requiereGrua: boolean;
  activo: boolean;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
  _count?: {
    retiros: number;
  };
}

export interface ICreateObjetoRetiro {
  codigo: string;
  nombre: string;
  descripcion?: string | null;
  requiereInventario: boolean;
  requiereYarda: boolean;
  requiereGrua: boolean;
  activo?: boolean;
}

export interface IUpdateObjetoRetiro {
  codigo?: string;
  nombre?: string;
  descripcion?: string | null;
  requiereInventario?: boolean;
  requiereYarda?: boolean;
  requiereGrua?: boolean;
  activo?: boolean;
}
