"use server";

import { currentToken } from "@/lib/auth";
import { RolActivo } from "@/types/next-auth";

const API_URL = process.env.API_URL;

/**
 * Obtiene los permisos y rutas disponibles para un rol específico del usuario
 * Utilizado cuando se cambia de rol
 */
export async function obtenerPermisosRutas(
  idUsuario: number,
  idRol: number
): Promise<{
  data?: RolActivo;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: "Error de configuración", error: true };
  }

  const token = await currentToken();

  if (!token) {
    return { message: "No autorizado", error: true };
  }

  try {
    const response = await fetch(
      `${API_URL}/usuarios/${idUsuario}/rol/${idRol}/permisos-rutas`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || "Error al obtener permisos y rutas",
        error: true,
      };
    }

    // Mapear respuesta a RolActivo
    const rolActivo: RolActivo = {
      id_rol: data.id_rol,
      codigo: data.codigo,
      nombre: data.nombre,
      rutas: data.rutas || [],
    };

    return {
      data: rolActivo,
      message: "Permisos y rutas obtenidos correctamente",
    };
  } catch (error) {
    console.error("❌ Error al obtener permisos-rutas:", error);
    return {
      message: "Error al procesar la solicitud",
      error: true,
    };
  }
}
