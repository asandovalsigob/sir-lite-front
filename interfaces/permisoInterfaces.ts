export interface ILimitacionHorario {
  dias_permitidos?: string[];
  hora_inicio?: string;
  hora_fin?: string;
  zona_horaria?: string;
  excepciones?: Record<string, { hora_fin?: string }>;
}

export interface ILimitacionTerritorial {
  sucursales?: string[];
  departamentos?: string[];
  areas?: string[];
  restricciones_ip?: string[];
}

export interface ICondicionesEspeciales {
  max_transacciones_dia?: number;
  max_monto_transaccion?: number;
  requiere_doble_validacion?: boolean;
  dias_espera_entre_transacciones?: number;
  horarios_especiales?: Record<string, { hora_fin?: string; max_transacciones?: number }>;
  alertas?: {
    notificar_supervisor_en_monto?: number;
    notificar_gerente_en_monto?: number;
  };
}

export interface IPermiso {
  id_permiso: number;
  id_rol: number;
  id_modulo_accion: number;
  permitido: boolean;
  limitacion_monetaria: number | null;
  limitacion_horario: ILimitacionHorario;
  limitacion_territorial: ILimitacionTerritorial;
  requiere_autorizacion: boolean;
  nivel_autorizacion_requerido: string | null;
  condiciones_especiales: ICondicionesEspeciales;
  activo: boolean;
  fecha_creacion: string;
  rol?: {
    id_rol: number;
    codigo: string;
    nombre: string;
    categoria: string | null;
    departamento: string | null;
  };
  moduloAccion?: {
    id_modulo_accion: number;
    id_modulo: number;
    codigo: string;
    nombre: string;
    descripcion: string;
    requiere_autorizacion: boolean;
    nivel_criticidad: string;
    orden_visualizacion: number;
    activo: boolean;
    modulo: {
      id_modulo: number;
      codigo: string;
      nombre: string;
      descripcion: string;
      categoria: string;
      icono: string | null;
    };
  };
}

export interface IModuloAccion {
  id_modulo_accion: number;
  id_modulo: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  requiere_autorizacion: boolean;
  nivel_criticidad: string;
  orden_visualizacion: number;
  activo: boolean;
  modulo: {
    id_modulo: number;
    codigo: string;
    nombre: string;
    descripcion: string;
    categoria: string;
    icono: string | null;
  };
}

export interface IModulo {
  id_modulo: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  icono: string | null;
  path: string | null;
  orden_visualizacion: number;
  activo: boolean;
  acciones: IModuloAccion[];
}

export interface ICreatePermiso {
  id_rol: number;
  id_modulo_accion: number;
  permitido: boolean;
  limitacion_monetaria?: number;
  limitacion_horario?: ILimitacionHorario;
  limitacion_territorial?: ILimitacionTerritorial;
  requiere_autorizacion?: boolean;
  nivel_autorizacion_requerido?: string;
  condiciones_especiales?: ICondicionesEspeciales;
  activo?: boolean;
}

export interface IUpdatePermiso {
  id_permiso: number;
  permitido?: boolean;
  limitacion_monetaria?: number;
  limitacion_horario?: ILimitacionHorario;
  limitacion_territorial?: ILimitacionTerritorial;
  requiere_autorizacion?: boolean;
  nivel_autorizacion_requerido?: string;
  condiciones_especiales?: ICondicionesEspeciales;
  activo?: boolean;
}

export interface IDeletePermisoResponse {
  message: string;
  permiso: IPermiso;
}

export interface IPermisoMatriz {
  roles: Array<{
    id_rol: number;
    codigo: string;
    nombre: string;
    departamento: string | null;
    categoria: string;
  }>;
  modulos: Array<{
    id_modulo: number;
    codigo: string;
    nombre: string;
    descripcion: string;
    icono: string | null;
    categoria: string;
    path: string | null;
    orden_visualizacion: number;
    activo: boolean;
    acciones: Array<{
      id_modulo_accion: number;
      codigo: string;
      nombre: string;
      nivel_criticidad: string;
      requiere_autorizacion: boolean;
      permisos_por_rol: Array<{
        id_rol: number;
        permitido: boolean;
        requiere_autorizacion: boolean;
        tiene_limitacion_monetaria: boolean;
        limitacion_monetaria?: string | null;
      }>;
    }>;
  }>;
}
