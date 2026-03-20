"use server";

import {
  ICreateEstadoRetiro,
  IGetEstadoRetiroResponse,
  IUpdateEstadoRetiro,
} from "@/interfaces/estadosRetiroInterfaces";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "estados-retiro";

export async function getEstadosRetiro(): Promise<{
  data?: IGetEstadoRetiroResponse[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  const token = await currentToken();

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
      return {
        message: data.message || "Error al obtener los estados de retiro",
        error: true,
      };
    }

    const resultData = Array.isArray(data) ? data : data.data || [];

    return {
      data: resultData,
      message: "Estados de retiro obtenidos correctamente",
    };
  } catch (error) {
    console.error("❌ Error al obtener estados de retiro:", error);
    return {
      message: "Error al procesar la petición",
      error: true,
    };
  }
}

export async function getEstadosRetiroActivos(): Promise<{
  data?: IGetEstadoRetiroResponse[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/activos`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || "Error al obtener los estados de retiro activos",
        error: true,
      };
    }

    const resultData = Array.isArray(data) ? data : data.data || [];

    return {
      data: resultData,
      message: "Estados de retiro activos obtenidos correctamente",
    };
  } catch (error) {
    console.error("❌ Error al obtener estados de retiro activos:", error);
    return {
      message: "Error al procesar la petición",
      error: true,
    };
  }
}

export async function getEstadoRetiroById(id: number): Promise<{
  data?: IGetEstadoRetiroResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  if (!id || id <= 0) {
    return {
      message: "ID no válido",
      error: true,
    };
  }

  const token = await currentToken();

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
      return {
        message: data.message || "Error al obtener el estado de retiro",
        error: true,
      };
    }

    return {
      data: data.data || data,
      message: "Estado de retiro obtenido correctamente",
    };
  } catch (error) {
    console.error("❌ Error al obtener estado de retiro:", error);
    return {
      message: "Error al procesar la petición",
      error: true,
    };
  }
}

export async function createEstadoRetiro(
  payload: Omit<ICreateEstadoRetiro, "idUsuarioCreacion">
): Promise<{
  data?: IGetEstadoRetiroResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  const token = await currentToken();
  const { currentUser } = await import("@/lib/auth");
  const usuario = await currentUser();
  const idUsuarioCreacion = Number(usuario?.id_user || usuario?.id_usuario || 0);

  if (!Number.isFinite(idUsuarioCreacion) || idUsuarioCreacion <= 0) {
    return {
      message: "Error de sesión: usuario no válido",
      error: true,
    };
  }

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ ...payload, idUsuarioCreacion }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || "Error al crear el estado de retiro",
        error: true,
      };
    }

    return {
      data: data.data || data,
      message: data.message || "Estado de retiro creado correctamente",
    };
  } catch (error) {
    console.error("❌ Error al crear estado de retiro:", error);
    return {
      message: "Error al crear el estado de retiro",
      error: true,
    };
  }
}

export async function updateEstadoRetiro(
  id: number,
  payload: Omit<IUpdateEstadoRetiro, "idUsuarioUltimaActualizacion">
): Promise<{
  data?: IGetEstadoRetiroResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  if (!id || id <= 0) {
    return {
      message: "ID no válido",
      error: true,
    };
  }

  const token = await currentToken();
  const { currentUser } = await import("@/lib/auth");
  const usuario = await currentUser();
  const idUsuarioUltimaActualizacion = Number(
    usuario?.id_user || usuario?.id_usuario || 0
  );

  if (!Number.isFinite(idUsuarioUltimaActualizacion) || idUsuarioUltimaActualizacion <= 0) {
    return {
      message: "Error de sesión: usuario no válido",
      error: true,
    };
  }

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ ...payload, idUsuarioUltimaActualizacion }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || "Error al actualizar el estado de retiro",
        error: true,
      };
    }

    return {
      data: data.data || data,
      message: data.message || "Estado de retiro actualizado correctamente",
    };
  } catch (error) {
    console.error("❌ Error al actualizar estado de retiro:", error);
    return {
      message: "Error al actualizar el estado de retiro",
      error: true,
    };
  }
}
