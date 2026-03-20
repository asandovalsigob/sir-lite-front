export interface IAccion {
  id: number;
  nombre: string;
  descripcion?: string;
}

export interface IPlanModulo {
  id: number;
  nombre: string;
  activo: boolean;
}

export interface IModulo {
  id_modulo: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  icono: string | null;
  categoria: string;
  subcategoria?: string | null;
  orden_visualizacion: number;
  activo: boolean;
  path?: string;
  acciones?: IAccion[];
  planModulos?: IPlanModulo[];
  _count?: {
    modulo_acciones?: number;
    plan_modulos?: number;
  };
}

export interface ICreateModulo {
  codigo: string;
  nombre: string;
  descripcion: string;
  icono?: string | null;
  categoria?: string;
  subcategoria?: string | null;
  orden_visualizacion?: number;
  activo: boolean;
  path?: string;
}

export interface IUpdateModulo {
  codigo?: string;
  nombre?: string;
  descripcion?: string;
  icono?: string | null;
  categoria?: string;
  subcategoria?: string | null;
  orden_visualizacion?: number;
  activo?: boolean;
  path?: string;
}

export interface IDeleteModuloResponse {
  message: string;
  modulo: IModulo;
}
