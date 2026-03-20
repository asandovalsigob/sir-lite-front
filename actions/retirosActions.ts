"use server";

import {
  IGetRetiroResponse,
  ICreateRetiro,
  IUpdateRetiro,
} from "@/interfaces/retirosInterfaces";
import { currentToken, currentUser } from "@/lib/auth";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "retiros";

export async function getRetiros(
  page: number = 1,
  pageSize: number = 10
): Promise<{
  data?: IGetRetiroResponse[];
  total?: number;
  page?: number;
  pageSize?: number;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log("Error: API_URL no está configurada");
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  const token = await currentToken();

  try {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });

    const response = await fetch(
      `${API_URL}/${BASE_ROUTE}?${params.toString()}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || "Error al obtener los retiros",
        error: true,
      };
    }

    return {
      data: data.data || data,
      total: data.total,
      page: data.page || page,
      pageSize: data.pageSize || pageSize,
      message: "Retiros obtenidos correctamente",
    };
  } catch (error) {
    console.log("Error al procesar la petición:", error);
    return {
      message: "Error al procesar la petición",
      error: true,
    };
  }
}

export async function getRetiroById(id: number): Promise<{
  data?: IGetRetiroResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log("Error: API_URL no está configurada");
    return {
      message: "Error de configuración del servidor",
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
        message: data.message || "Error al obtener el retiro",
        error: true,
      };
    }

    // La API responde { success, message, data }
    const payload = (data && (data.data || data)) as IGetRetiroResponse;

    return {
      data: payload,
      message: data.message || "Retiro obtenido correctamente",
    };
  } catch (error) {
    console.log("Error al procesar la petición:", error);
    return {
      message: "Error al procesar la petición",
      error: true,
    };
  }
}

export async function createRetiro(retiro: ICreateRetiro): Promise<{
  data?: IGetRetiroResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log("Error: API_URL no está configurada");
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  const token = await currentToken();
  const usuario = await currentUser();
  const idUsuario = Number(usuario?.id_user);

  // Validar idUsuarioCreacion
  if (!Number.isFinite(idUsuario) || idUsuario <= 0) {
    console.error("❌ Error: idUsuarioCreacion inválido. Recibido:", usuario?.id_user);
    return {
      message: "Error de sesión: ID de usuario no válido",
      error: true,
    };
  }

  try {
    const payload = {
      ...retiro,
      idUsuarioCreacion: idUsuario,
    } as ICreateRetiro;


    const response = await fetch(`${API_URL}/${BASE_ROUTE}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || "Error al crear el retiro",
        error: true,
      };
    }

    return {
      data,
      message: "Retiro creado correctamente",
    };
  } catch (error) {
    console.log("Error al procesar la petición:", error);
    return {
      message: "Error al crear el retiro",
      error: true,
    };
  }
}

export async function updateRetiro(
  id: number,
  retiro: IUpdateRetiro
): Promise<{
  data?: IGetRetiroResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log("Error: API_URL no está configurada");
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  const token = await currentToken();
  const usuario = await currentUser();
  const idUsuario = Number(usuario?.id_usuario);

  try {
    const payload = {
      ...retiro,
      idUsuarioCreacion: idUsuario,
    } as IUpdateRetiro;

    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      return {
        message: data.message || "Error al actualizar el retiro",
        error: true,
      };
    }

    return {
      data,
      message: "Retiro actualizado correctamente",
    };
  } catch (error) {
    console.log("Error al procesar la petición:", error);
    return {
      message: "Error al actualizar el retiro",
      error: true,
    };
  }
}

export async function updateRetiroStatus(
  id: number,
  idEstadoRetiro: number,
  fechaLiberacion?: string,
  montoLiberacion?: number | null
): Promise<{
  data?: IGetRetiroResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log("Error: API_URL no está configurada");
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  const token = await currentToken();
  const usuario = await currentUser();
  const idUsuario = Number(usuario?.id_usuario);

  try {
    const payload: {
      idEstadoRetiro: number;
      idUsuarioUltimaActualizacion: number;
      fechaLiberacion?: string;
      montoLiberacion?: number;
    } = {
      idEstadoRetiro,
      idUsuarioUltimaActualizacion: idUsuario,
    };

    // Solo agregar campos opcionales si tienen valor
    if (fechaLiberacion) {
      payload.fechaLiberacion = fechaLiberacion;
    }
    if (montoLiberacion !== undefined && montoLiberacion !== null) {
      payload.montoLiberacion = montoLiberacion;
    }

    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || "Error al actualizar el estado del retiro",
        error: true,
      };
    }

    return {
      data,
      message: "Estado del retiro actualizado correctamente",
    };
  } catch (error) {
    console.log("Error al procesar la petición:", error);
    return {
      message: "Error al actualizar el estado del retiro",
      error: true,
    };
  }
}
