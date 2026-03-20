"use server";

import { RolesPermisosResponse, UsuarioRol } from "@/interfaces/cambioRoles/cambioRolesInterface";
import { RolActivo } from "@/types/next-auth";
import { obtenerPermisosRutas } from "@/actions/permisosRutasActions";

const API_URL = process.env.API_URL;

export async function obtenerRolesPermisos(
  idUsuario: number,
  token?: string
): Promise<RolesPermisosResponse> {
  try {
    if (!token) {
      throw new Error("Token de autenticación no proporcionado");
    }

    const response = await fetch(
      `${API_URL}/usuarios/${idUsuario}/roles-permisos`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      let errorText = '';
      try {
        errorText = await response.text();
      } catch {
        errorText = 'No se pudo leer el cuerpo de la respuesta';
      }

      console.error("❌ Error en API obtenerRolesPermisos:", {
        status: response.status,
        statusText: response.statusText,
        body: errorText,
        url: `${API_URL}/usuarios/${idUsuario}/roles-permisos`,
        headers: Object.fromEntries(response.headers.entries())
      });

      if (response.status === 401) {
        throw new Error("No autorizado. Por favor, inicia sesión nuevamente.");
      }

      if (response.status === 404) {
        throw new Error("Usuario no encontrado o no tiene roles asignados.");
      }

      if (response.status === 431) {
        throw new Error("Los encabezados de la petición son demasiado grandes. Por favor, cierra sesión e inicia sesión nuevamente.");
      }

      if (response.status === 500) {
        throw new Error("Error interno del servidor. Por favor, contacta al administrador.");
      }

      throw new Error(
        `Error al obtener roles y permisos (${response.status}): ${response.statusText}`
      );
    }

    let data: RolesPermisosResponse;
    try {
      data = await response.json();
    } catch (parseError) {
      console.error("❌ Error al parsear JSON:", parseError);
      throw new Error("La respuesta del servidor no es un JSON válido");
    }

    // Validar que la respuesta tenga la estructura esperada
    if (!data || !data.usuario) {
      console.error("Respuesta inválida del servidor:", data);
      throw new Error("Respuesta del servidor con formato inválido");
    }

    return data;
  } catch (error) {
    console.error("Error en obtenerRolesPermisos:", error);
    throw error;
  }
}

/**
 * Prepara los datos del nuevo rol para actualizar la sesión
 * Obtiene permisos, rutas y datos del nuevo rol activo
 */
export async function prepararCambioRol(
  usuarioRol: UsuarioRol,
  idUsuario: number
): Promise<{
  rol_activo: RolActivo;
  permissions: string[];
}> {
  try {
    // Normalizar objeto de rol: algunos endpoints devuelven `rol`, otros `roles`
    const rol = usuarioRol.rol || usuarioRol.roles;

    if (!rol) {
      throw new Error("No se encontró información del rol");
    }

    // Obtener permisos y rutas del nuevo rol
    const permisosRutasResult = await obtenerPermisosRutas(
      idUsuario,
      usuarioRol.id_rol
    );

    if (permisosRutasResult.error || !permisosRutasResult.data) {
      throw new Error(
        permisosRutasResult.message || "Error al obtener permisos y rutas"
      );
    }

    // Extraer códigos de permisos desde las rutas
    const permissions = (permisosRutasResult.data.rutas || [])
      .map((ruta) => ruta.codigo)
      .filter(Boolean);

    return {
      rol_activo: permisosRutasResult.data,
      permissions: permissions,
    };
  } catch (error) {
    console.error("❌ Error al preparar cambio de rol:", error);
    throw error;
  }
}
