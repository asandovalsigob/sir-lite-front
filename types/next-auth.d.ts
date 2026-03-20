import { DefaultSession, DefaultUser } from "next-auth";
import "next-auth/jwt";

// Interfaces del Backend
export interface BackendUser {
    id_usuario: number;
    nombre_usuario: string;
    email: string;
    nombre_completo?: string;
    nombre?: string;
    apellido_paterno?: string;
    apellido_materno?: string;
    departamento?: string;
    puesto?: string;
    id_empresa?: number;
    numero_empleado?: string;
    curp?: string | null;
    rfc?: string | null;
    nivel?: string;
    fecha_ingreso?: string | null;
    id_horario_base?: number;
    id_rol_por_defecto?: number;
    telefono?: string | null;
    extension?: string | null;
    activo?: boolean;
    fecha_creacion?: string;
}

export interface ModuloAccion {
    id_modulo_accion: number;
    id_modulo: number;
    codigo: string;
    nombre: string;
    descripcion: string;
    requiere_autorizacion: boolean;
    nivel_criticidad: string;
    orden_visualizacion: number;
    activo: boolean;
}

export interface BackendPermiso {
    id_permiso: number;
    id_rol: number;
    id_modulo_accion: number;
    permitido: boolean;
    limitacion_monetaria?: number | null;
    limitacion_horario?: {
        hora_fin?: string;
        hora_inicio?: string;
        zona_horaria?: string;
        dias_permitidos?: string[];
    };
    limitacion_territorial?: {
        areas?: string[];
        sucursales?: string[];
        departamentos?: string[];
        restricciones_ip?: string[];
    };
    requiere_autorizacion?: boolean;
    nivel_autorizacion_requerido?: string | null;
    condiciones_especiales?: {
        requiere_doble_validacion?: boolean;
    };
    activo?: boolean;
    fecha_creacion?: string;
    moduloAccion?: ModuloAccion;
    modulo_acciones?: ModuloAccion;
}

export interface BackendRole {
    id_rol: number;
    codigo: string;
    nombre: string;
    descripcion?: string;
    categoria?: string;
    nivel?: string;
    departamento?: string | null;
    prioridad_orden?: number;
    es_rol_principal?: boolean;
    puede_ser_por_defecto?: boolean;
    requiere_aprobacion?: boolean;
    limites_generales?: Record<string, unknown>;
    activo?: boolean;
    fecha_creacion?: string;
    permisos?: BackendPermiso[];
}

export interface BackendUserRole {
    id_usuario_rol: number;
    id_usuario?: number;
    id_rol: number;
    codigo: string;
    nombre: string;
    prioridad_usuario: number;
    es_rol_principal: boolean;
    id_horario_especifico?: number | null;
    contexto_especifico?: Record<string, unknown>;
    fecha_inicio?: string;
    fecha_fin?: string | null;
    limites_personalizados?: Record<string, unknown>;
    activo?: boolean;
    fecha_asignacion?: string;
    autorizado_por?: string | null;
    // Soportar ambos formatos del backend
    rol?: BackendRole;
    roles?: BackendRole;
}

export interface RolActivo {
    id_rol: number;
    codigo: string;
    nombre: string;
    rutas: Array<{
        id_modulo: number;
        codigo: string;
        nombre: string;
        path: string;
        icono?: string | null;
        categoria: string;
        orden_visualizacion: number;
    }>;
}

// Respuesta del Backend (nuevo formato)
export interface LoginResponse {
    access_token: string;
    refresh_token: string;
    user: BackendUser;
    roles: BackendUserRole[];
    rol_activo: RolActivo;
    token_expires_in: number;
    refresh_expires_in: number;
}

// Usuario personalizado para NextAuth
export interface CustomUser extends DefaultUser {
    access_token: string;
    refresh_token: string;
    email: string;
    id_user: number;
    name?: string;
    user_data: BackendUser;
    roles: BackendUserRole[];
    rol_activo: RolActivo;
    permissions: string[];
}

declare module "next-auth" {
    interface Session {
        access_token: string;
        refresh_token: string;
        email: string;
        error?: "ForceLogout" | "RefreshTokenExpired" | "SessionExpired";
        user: CustomUser & DefaultSession["user"];
    }

    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface User extends CustomUser {
        // Extensión de CustomUser para NextAuth
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        access_token: string;
        refresh_token: string;
        email: string;
        id_user: number;
        name?: string;
        user_data: BackendUser;
        roles: BackendUserRole[];
        rol_activo: RolActivo;
        permissions: string[];
        error?: "RefreshTokenExpired" | "RefreshAccessTokenError" | "SessionExpired";
    }
}