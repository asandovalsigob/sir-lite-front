"use server";

import { IGetObjetoRetiroResponse, ICreateObjetoRetiro, IUpdateObjetoRetiro } from "@/interfaces/objetoRetiroInterfaces";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "objetos-retiro";

/**
 * Obtiene todos los objetos de retiro del sistema
 * @returns Lista de objetos de retiro o error
 */
export async function getObjetosRetiro(): Promise<{
  data?: IGetObjetoRetiroResponse[];
  message: string;
  error?: boolean;
}> {
  // Validar configuración
  if (!API_URL) {
    console.error("❌ Error: API_URL no está configurada");
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  // Validar token
  const token = await currentToken();
  if (!token) {
    console.error("❌ Error: No hay token de autenticación");
    return {
      message: "Error de autenticación",
      error: true,
    };
  }

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("❌ Error API:", data);
      return {
        message: data.message || "Error al obtener los objetos de retiro",
        error: true,
      };
    }

    // Normalizar respuesta
    const resultData = Array.isArray(data) ? data : data.data || [];

    return {
      data: resultData,
      message: "Objetos de retiro obtenidos correctamente",
    };
  } catch (error) {
    console.error("❌ Error en catch:", error);
    return {
      message: "Error al procesar la petición",
      error: true,
    };
  }
}

/**
 * Obtiene un objeto de retiro por su ID
 * @param id - ID del objeto de retiro
 * @returns Objeto de retiro o error
 */
export async function getObjetoRetiroById(id: number): Promise<{
  data?: IGetObjetoRetiroResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.error("❌ Error: API_URL no está configurada");
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  if (!id || id <= 0) {
    console.error("❌ Error: ID no válido");
    return {
      message: "ID no válido",
      error: true,
    };
  }

  const token = await currentToken();
  if (!token) {
    console.error("❌ Error: No hay token de autenticación");
    return {
      message: "Error de autenticación",
      error: true,
    };
  }

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("❌ Error API:", data);
      return {
        message: data.message || "Error al obtener el objeto de retiro",
        error: true,
      };
    }

    return {
      data: data.data || data,
      message: "Objeto de retiro obtenido correctamente",
    };
  } catch (error) {
    console.error("❌ Error en catch:", error);
    return {
      message: "Error al procesar la petición",
      error: true,
    };
  }
}

/**
 * Crea un nuevo objeto de retiro
 * @param objetoRetiro - Datos del objeto de retiro a crear
 * @returns Objeto creado o error
 */
export async function createObjetoRetiro(
  objetoRetiro: ICreateObjetoRetiro
): Promise<{
  data?: IGetObjetoRetiroResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.error("❌ Error: API_URL no está configurada");
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  if (!objetoRetiro?.codigo?.trim() || !objetoRetiro?.nombre?.trim()) {
    console.error("❌ Error: Datos inválidos");
    return {
      message: "Código y nombre son requeridos",
      error: true,
    };
  }

  const token = await currentToken();
  if (!token) {
    console.error("❌ Error: No hay token de autenticación");
    return {
      message: "Error de autenticación",
      error: true,
    };
  }

  const { currentUser } = await import("@/lib/auth");
  const usuario = await currentUser();
  const idUsuario = Number(usuario?.id_user || usuario?.id_usuario || 0);

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ ...objetoRetiro, idUsuarioCreacion: idUsuario }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("❌ Error API:", data);
      return {
        message: data.message || "Error al crear el objeto de retiro",
        error: true,
      };
    }

    return {
      data: data.data || data,
      message: "Objeto de retiro creado correctamente",
    };
  } catch (error) {
    console.error("❌ Error en catch:", error);
    return {
      message: "Error al crear el objeto de retiro",
      error: true,
    };
  }
}

/**
 * Actualiza un objeto de retiro existente
 * @param id - ID del objeto a actualizar
 * @param objetoRetiro - Datos a actualizar
 * @returns Objeto actualizado o error
 */
export async function updateObjetoRetiro(
  id: number,
  objetoRetiro: IUpdateObjetoRetiro
): Promise<{
  data?: IGetObjetoRetiroResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.error("❌ Error: API_URL no está configurada");
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  if (!id || id <= 0) {
    console.error("❌ Error: ID no válido");
    return {
      message: "ID no válido",
      error: true,
    };
  }

  const token = await currentToken();
  if (!token) {
    console.error("❌ Error: No hay token de autenticación");
    return {
      message: "Error de autenticación",
      error: true,
    };
  }

  const { currentUser } = await import("@/lib/auth");
  const usuario = await currentUser();
  const idUsuario = Number(usuario?.id_user || usuario?.id_usuario || 0);

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ ...objetoRetiro, idUsuarioUltimaActualizacion: idUsuario }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("❌ Error API:", data);
      return {
        message: data.message || "Error al actualizar el objeto de retiro",
        error: true,
      };
    }

    return {
      data: data.data || data,
      message: "Objeto de retiro actualizado correctamente",
    };
  } catch (error) {
    console.error("❌ Error en catch:", error);
    return {
      message: "Error al actualizar el objeto de retiro",
      error: true,
    };
  }
}

/**
 * Elimina (soft delete) un objeto de retiro
 * @param id - ID del objeto a eliminar
 * @returns Respuesta de eliminación o error
 */
export async function deleteObjetoRetiro(
  id: number
): Promise<{
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.error("❌ Error: API_URL no está configurada");
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  if (!id || id <= 0) {
    console.error("❌ Error: ID no válido");
    return {
      message: "ID no válido",
      error: true,
    };
  }

  const token = await currentToken();
  if (!token) {
    console.error("❌ Error: No hay token de autenticación");
    return {
      message: "Error de autenticación",
      error: true,
    };
  }

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("❌ Error API:", data);
      return {
        message: data.message || "Error al eliminar el objeto de retiro",
        error: true,
      };
    }

    return {
      message: "Objeto de retiro eliminado correctamente",
    };
  } catch (error) {
    console.error("❌ Error en catch:", error);
    return {
      message: "Error al eliminar el objeto de retiro",
      error: true,
    };
  }
}
