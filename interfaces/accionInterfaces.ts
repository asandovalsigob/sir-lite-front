export interface IAccion {
  id_modulo_accion: number;
  id_modulo: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  requiere_autorizacion: boolean;
  nivel_criticidad: string;
  orden_visualizacion: number;
  activo: boolean;
  modulo?: {
    id_modulo: number;
    codigo: string;
    nombre: string;
    categoria: string;
    icono: string | null;
  };
  modulos?: {
    id_modulo: number;
    codigo: string;
    nombre: string;
    categoria: string;
    icono: string | null;
  };
}

export interface IAccionWithCount extends IAccion {
  _count: {
    permisosMunicipal: number;
    logActividadesMunicipal: number;
  };
}

export interface IAccionWithDetails extends IAccion {
  permisosMunicipal: unknown[];
  logActividadesMunicipal: unknown[];
  _count: {
    permisosMunicipal: number;
    logActividadesMunicipal: number;
  };
}

export interface ICreateAccion {
  id_modulo: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  requiere_autorizacion: boolean;
  nivel_criticidad: string;
  orden_visualizacion: number;
  activo: boolean;
}

export interface IUpdateAccion {
  id_modulo_accion: number;
  id_modulo?: number;
  codigo?: string;
  nombre?: string;
  descripcion?: string;
  requiere_autorizacion?: boolean;
  nivel_criticidad?: string;
  orden_visualizacion?: number;
  activo?: boolean;
}

export interface IDuplicateAccion {
  id_modulo_accion: number;
  nuevoCodigo: string;
  nuevoNombre: string;
}

export interface IDeleteAccionResponse {
  message: string;
  accion: IAccion;
}

export interface IAccionEstadisticas {
  total: number;
  activas: number;
  inactivas: number;
  conAutorizacion: number;
  distribucionPorNivelCriticidad: Array<{
    _count: number;
    nivel_criticidad: string;
  }>;
  distribucionPorModulo: Array<{
    modulo: {
      id_modulo: number;
      codigo: string;
      nombre: string;
      categoria: string;
    };
    totalAcciones: number;
    maxOrden: number;
  }>;
}
