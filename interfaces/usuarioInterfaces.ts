export interface IHorarioBase {
  id_horario: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
}

export interface IRolPorDefecto {
  id_rol: number;
  codigo: string;
  nombre: string;
  categoria: string;
  nivel: string;
  departamento?: string | null;
}

export interface IUsuario {
  id_usuario: number;
  id_empresa: number;
  numero_empleado: string;
  nombre_usuario: string;
  email: string;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  curp: string | null;
  rfc: string | null;
  departamento: string;
  puesto: string;
  nivel: string;
  fecha_ingreso: string | null;
  id_horario_base: number;
  id_rol_por_defecto: number | null;
  telefono: string | null;
  extension: string | null;
  activo: boolean;
  fecha_creacion: string;
  horarioBase?: IHorarioBase;
  rolPorDefecto?: IRolPorDefecto | null;
}

export interface IUsuarioWithCount extends IUsuario {
  _count: {
    usuarioRoles: number;
    sesiones: number;
  };
}

// Tipo para un rol en la relación usuario-rol
interface IUsuarioRolRelacion {
  id_usuario_rol: number;
  id_usuario: number;
  id_rol: number;
  prioridad_usuario: number;
  es_rol_principal: boolean;
  id_horario_especifico?: number | null;
  contexto_especifico?: Record<string, unknown>;
  fecha_inicio: string;
  fecha_fin?: string | null;
  limites_personalizados?: Record<string, unknown>;
  activo: boolean;
  fecha_asignacion: string;
  autorizado_por?: string | null;
  roles: {
    id_rol: number;
    codigo: string;
    nombre: string;
    categoria: string;
    nivel: string;
    departamento?: string | null;
  };
  horarios?: Record<string, unknown> | null;
}

export interface IUsuarioWithDetails extends IUsuario {
  // Backend puede retornar snake_case (usuario_roles) o camelCase (usuarioRoles)
  usuarioRoles?: IUsuarioRolRelacion[];
  usuario_roles?: IUsuarioRolRelacion[];
  
  // Otros campos del response
  horarios?: Record<string, unknown>;
  roles?: Record<string, unknown>;
  sesiones?: Record<string, unknown>[];
  _count?: {
    usuarioRoles?: number;
    sesiones?: number;
    logActividades?: number;
  };
}

export interface ICreateUsuario {
  id_empresa: number;
  numero_empleado: string;
  nombre_usuario: string;
  email: string;
  password: string;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  curp?: string;
  rfc?: string;
  departamento: string;
  puesto: string;
  nivel: string;
  fecha_ingreso?: string;
  id_horario_base: number;
  telefono?: string;
  extension?: string;
  activo: boolean;
  roles: IRolesUsuario[];
}

export interface IRolesUsuario {
  id_rol: number;
  prioridad_usuario: number;
  es_rol_principal: boolean;
  fecha_inicio: string;
  activo: boolean;
}

export interface IUpdateUsuario {
  id_empresa?: number;
  numero_empleado?: string;
  nombre_usuario?: string;
  email?: string;
  password?: string;
  nombre?: string;
  apellido_paterno?: string;
  apellido_materno?: string;
  curp?: string;
  rfc?: string;
  departamento?: string;
  puesto?: string;
  nivel?: string;
  fecha_ingreso?: string;
  id_horario_base?: number;
  telefono?: string;
  extension?: string;
  activo?: boolean;
  roles?: IRolesUsuario[];
}

export interface IUsuarioActivo {
  id_usuario: number;
  numero_empleado: string;
  nombre_usuario: string;
  email: string;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  departamento: string;
  puesto: string;
  telefono: string | null;
  extension: string | null;
  fecha_creacion: string;
}

export type UsuarioFormSubmitData = ICreateUsuario | IUpdateUsuario;
