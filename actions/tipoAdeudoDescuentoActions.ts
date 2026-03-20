"use server";

import { currentToken } from "@/lib/auth";
import {
  IGetTipoAdeudoDescuentoResponse,
  ICreateTipoAdeudoDescuento,
  IUpdateTipoAdeudoDescuento,
} from "@/interfaces/tipoAdeudoDescuentoInterfaces";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "tipo-adeudo-descuento";

// READ - Listar con paginación y filtros
export async function getTiposAdeudosDescuentos(
  page: number = 1,
  pageSize: number = 10,
  filters?: {
    idTipoAdeudo?: number;
    idDescuento?: number;
    activo?: boolean;
  }
): Promise<{
  data?: IGetTipoAdeudoDescuentoResponse[];
  total?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log("❌ Error: API_URL no está configurada");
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

    // Agregar filtros si existen
    if (filters?.idTipoAdeudo !== undefined) {
      params.append("idTipoAdeudo", String(filters.idTipoAdeudo));
    }
    if (filters?.idDescuento !== undefined) {
      params.append("idDescuento", String(filters.idDescuento));
    }
    if (filters?.activo !== undefined) {
      params.append("activo", String(filters.activo));
    }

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
        message: data.message || "Error al obtener los registros",
        error: true,
      };
    }

    return {
      data: data.data || [],
      total: data.total,
      page: data.page || page,
      pageSize: data.pageSize || pageSize,
      totalPages: data.totalPages,
      message: "Registros obtenidos correctamente",
    };
  } catch (error) {
    console.log("❌ Error al procesar la petición:", error);
    return {
      message: "Error al procesar la petición",
      error: true,
    };
  }
}

// READ - Obtener por ID
export async function getTipoAdeudoDescuentoById(
  id: number
): Promise<{
  data?: IGetTipoAdeudoDescuentoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: "Error de configuración", error: true };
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
      return { message: data.message || "Registro no encontrado", error: true };
    }

    return { data: data.data || data, message: "Éxito" };
  } catch (error) {
    console.log("❌ Error al obtener registro:", error);
    return { message: "Error al obtener registro", error: true };
  }
}

// CREATE
export async function createTipoAdeudoDescuento(
  payload: ICreateTipoAdeudoDescuento
): Promise<{
  data?: IGetTipoAdeudoDescuentoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: "Error de configuración", error: true };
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
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || "Error al crear registro",
        error: true,
      };
    }

    console.log("✅ Registro creado:", data);
    return { data: data.data || data, message: data.message || "Creado correctamente" };
  } catch (error) {
    console.log("❌ Error al crear:", error);
    return { message: "Error al crear registro", error: true };
  }
}

// UPDATE
export async function updateTipoAdeudoDescuento(
  id: number,
  payload: IUpdateTipoAdeudoDescuento
): Promise<{
  data?: IGetTipoAdeudoDescuentoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: "Error de configuración", error: true };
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
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || "Error al actualizar",
        error: true,
      };
    }

    console.log("✅ Registro actualizado:", data);
    return {
      data: data.data || data,
      message: data.message || "Actualizado correctamente",
    };
  } catch (error) {
    console.log("❌ Error al actualizar:", error);
    return { message: "Error al actualizar registro", error: true };
  }
}

// DELETE - Soft delete
export async function deleteTipoAdeudoDescuento(
  id: number
): Promise<{
  data?: IGetTipoAdeudoDescuentoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: "Error de configuración", error: true };
  }

  const token = await currentToken();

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
      return {
        message: data.message || "Error al eliminar",
        error: true,
      };
    }

    console.log("✅ Registro eliminado:", data);
    return {
      data: data.data || data,
      message: data.message || "Eliminado correctamente",
    };
  } catch (error) {
    console.log("❌ Error al eliminar:", error);
    return { message: "Error al eliminar registro", error: true };
  }
}
