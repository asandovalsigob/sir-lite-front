export interface RefreshTokenResponse {
    access_token: string;
    refresh_token: string;
    expires_in: number;
}

export interface LogoutResponse {
    message: string;
    success: boolean;
}

export interface LoginApiResponse {
    access_token: string;
    user: {
        id_usuario: number;
        id_empresa: number;
        numero_empleado: string;
        nombre_usuario: string;
        email: string;
        nombre: string;
        apellido_paterno: string;
        apellido_materno: string;
        departamento: string;
        puesto: string;
        nivel: string;
        activo: boolean;
    };
    roles: Array<{
        id_rol: number;
        rol: {
            nombre: string;
            descripcion: string;
            permisos: any[];
        };
    }>;
}
