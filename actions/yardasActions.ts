"use server";

import { IGetYardaResponse, ICreateYarda, IUpdateYarda } from "@/interfaces/yardas/yardasInterface";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "yardas";

export async function getYardas(page: number = 1, pageSize: number = 10): Promise<{
  data?: IGetYardaResponse[];
  total?: number;
  page?: number;
  pageSize?: number;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log("📋 Error: API_URL no está configurada");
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

    const response = await fetch(`${API_URL}/${BASE_ROUTE}?${params.toString()}`, {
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
        message: data.message || "Error al obtener las yardas",
        error: true,
      };
    }

    return {
      data: data.data || data,
      total: data.total,
      page: data.page || page,
      pageSize: data.pageSize || pageSize,
      message: "Yardas obtenidas correctamente",
    };
  } catch (error) {
    console.log("❌ Error al procesar la petición:", error);
    return {
      message: "Error al procesar la petición",
      error: true,
    };
  }
}

export async function getYardaById(id: string): Promise<{
  data?: IGetYardaResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log("📋 Error: API_URL no está configurada");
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
        message: data.message || "Error al obtener la yarda",
        error: true,
      };
    }

    return {
      data: data.data || data,
      message: "Yarda obtenida correctamente",
    };
  } catch (error) {
    console.log("❌ Error al procesar la petición:", error);
    return {
      message: "Error al procesar la petición",
      error: true,
    };
  }
}

export async function createYarda(payload: ICreateYarda): Promise<{
  data?: IGetYardaResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log("📋 Error: API_URL no está configurada");
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || "Error al crear la yarda",
        error: true,
      };
    }

    return {
      data: data.data || data,
      message: data.message || "Yarda creada correctamente",
    };
  } catch (error) {
    console.log("❌ Error al procesar la petición:", error);
    return {
      message: "Error al procesar la petición",
      error: true,
    };
  }
}

export async function updateYarda(id: string, payload: IUpdateYarda): Promise<{
  data?: IGetYardaResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log("📋 Error: API_URL no está configurada");
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || "Error al actualizar la yarda",
        error: true,
      };
    }

    return {
      data: data.data || data,
      message: data.message || "Yarda actualizada correctamente",
    };
  } catch (error) {
    console.log("❌ Error al procesar la petición:", error);
    return {
      message: "Error al procesar la petición",
      error: true,
    };
  }
}

export async function deleteYarda(id: string): Promise<{
  data?: IGetYardaResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log("📋 Error: API_URL no está configurada");
    return {
      message: "Error de configuración del servidor",
      error: true,
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || "Error al eliminar la yarda",
        error: true,
      };
    }

    return {
      data: data.data || data,
      message: data.message || "Yarda eliminada correctamente",
    };
  } catch (error) {
    console.log("❌ Error al procesar la petición:", error);
    return {
      message: "Error al procesar la petición",
      error: true,
    };
  }
}
