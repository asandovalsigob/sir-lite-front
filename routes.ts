/**
 * Rutas públicas accesibles sin autenticación
 * @type {string[]}
 */
export const publicRoutes: string[] = [];

/**
 * Rutas de autenticación que redirigen a usuarios ya logueados
 * @type {string[]}
 */
export const authRoutes: string[] = [
    "/login",
    "/error",
];

/**
 * Prefijo para rutas de autenticación de API
 * @type {string}
 */
export const apiAuthPrefix = "/api/auth";

/**
 * Rutas de redirección después del login
 */
export const DEFAULT_LOGIN_REDIRECT = "/";