export interface Usuario {
  id_usuario: number;
  nombre_usuario: string;
  email: string;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  activo: boolean;
}

export interface Rol {
  id_rol: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  nivel: string;
  departamento: string | null;
  prioridad_orden: number;
  es_rol_principal: boolean;
  puede_ser_por_defecto: boolean;
  requiere_aprobacion: boolean;
  limites_generales: Record<string, unknown>;
  activo: boolean;
  fecha_creacion: string;
  permisos: unknown[];
}

export interface UsuarioRol {
  id_usuario_rol: number;
  id_usuario: number;
  id_rol: number;
  prioridad_usuario: number;
  es_rol_principal: boolean;
  id_horario_especifico: number | null;
  contexto_especifico: Record<string, unknown>;
  fecha_inicio: string;
  fecha_fin: string | null;
  limites_personalizados: Record<string, unknown>;
  activo: boolean;
  fecha_asignacion: string;
  autorizado_por: string | null;
  // Soportar ambos formatos del backend: algunos usan 'rol', otros 'roles'
  rol?: Rol;
  roles?: Rol;
}

export interface RolesPermisosResponse {
  usuario: Usuario;
  roles: UsuarioRol[];
  totalRoles: number;
  totalPermisos: number;
}
