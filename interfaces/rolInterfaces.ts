export interface ILimitesGenerales {
  max_autorizacion_monetaria?: number;
  puede_aprobar_vacaciones?: boolean;
  acceso_datos_confidenciales?: boolean;
  puede_crear_usuarios?: boolean;
  [key: string]: any;
}

export interface IRol {
  id_rol: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  categoria: string | null;
  nivel: string | null;
  departamento: string | null;
  prioridad_orden: number;
  es_rol_principal: boolean;
  puede_ser_por_defecto: boolean;
  requiere_aprobacion: boolean;
  limites_generales: ILimitesGenerales;
  activo: boolean;
  fecha_creacion: string;
  permisos: any[];
  _count: {
    usuarioRoles: number;
    permisos: number;
  };
}

export interface IRolWithDetails extends IRol {
  usuarioRoles: Array<{
    id_usuario_rol: number;
    id_usuario: number;
    prioridad_usuario: number;
    es_rol_principal: boolean;
    usuario: {
      id_usuario: number;
      nombre_usuario: string;
      nombre: string;
      apellido_paterno: string;
      apellido_materno: string;
      email: string;
      departamento: string;
      puesto: string;
    };
  }>;
}

export interface ICreateRol {
  codigo: string;
  nombre: string;
  descripcion?: string;
  categoria?: string;
  nivel?: string;
  departamento?: string;
  prioridad_orden: number;
  es_rol_principal: boolean;
  puede_ser_por_defecto: boolean;
  requiere_aprobacion: boolean;
  limites_generales?: ILimitesGenerales;
  activo: boolean;
}

export interface IUpdateRol {
  id_rol: number;
  codigo?: string;
  nombre?: string;
  descripcion?: string;
  categoria?: string;
  nivel?: string;
  departamento?: string;
  prioridad_orden?: number;
  es_rol_principal?: boolean;
  puede_ser_por_defecto?: boolean;
  requiere_aprobacion?: boolean;
  limites_generales?: ILimitesGenerales;
  activo?: boolean;
}

export type RolFormSubmitData = ICreateRol | IUpdateRol;

export interface IDeleteRolResponse {
  message: string;
  rol: IRol;
}
