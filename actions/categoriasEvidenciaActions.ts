"use server";

import {
  IGetCategoriaEvidenciaResponse,
  ICreateCategoriaEvidencia,
  IUpdateCategoriaEvidencia,
} from "@/interfaces/categoriasEvidenciaInterfaces";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "categorias-evidencia";

export async function getCategoriasEvidencia(): Promise<{
  data?: IGetCategoriaEvidenciaResponse[];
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
    const response = await fetch(`${API_URL}/${BASE_ROUTE}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const data = await response.json();
    // console.log("📸 Respuesta de categorías de evidencia:", JSON.stringify(data, null, 2));

    if (!response.ok) {
      console.log("❌ Error en respuesta:", data);
      return {
        message: data.message || "Error al obtener las categorías de evidencia",
        error: true,
      };
    }

    // La API devuelve un array directo o dentro de data.data
    const categorias = Array.isArray(data) ? data : (data.data || []);
    // console.log(`✅ ${categorias.length} categorías de evidencia cargadas`);

    return {
      data: categorias,
      message: "Categorías de evidencia obtenidas correctamente",
    };
  } catch (error) {
    console.log("❌ Error al procesar la petición:", error);
    return {
      message: "Error al procesar la petición",
      error: true,
    };
  }
}

export async function getCategoriaEvidenciaById(id: number): Promise<{
  data?: IGetCategoriaEvidenciaResponse;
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
        message: data.message || "Error al obtener la categoría de evidencia",
        error: true,
      };
    }

    return {
      data,
      message: "Categoría de evidencia obtenida correctamente",
    };
  } catch (error) {
    console.log("❌ Error al procesar la petición:", error);
    return {
      message: "Error al procesar la petición",
      error: true,
    };
  }
}

export async function createCategoriaEvidencia(
  payload: ICreateCategoriaEvidencia
): Promise<{
  data?: IGetCategoriaEvidenciaResponse;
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
  const { currentUser } = await import("@/lib/auth");
  const usuario = await currentUser();
  const idUsuario = Number(usuario?.id_usuario);

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ ...payload, idUsuarioCreacion: idUsuario }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || "Error al crear la categoría de evidencia",
        error: true,
      };
    }

    return {
      data,
      message: "Categoría de evidencia creada correctamente",
    };
  } catch (error) {
    console.log("❌ Error al procesar la petición:", error);
    return {
      message: "Error al crear la categoría de evidencia",
      error: true,
    };
  }
}

export async function updateCategoriaEvidencia(
  id: number,
  payload: IUpdateCategoriaEvidencia
): Promise<{
  data?: IGetCategoriaEvidenciaResponse;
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
  const { currentUser } = await import("@/lib/auth");
  const usuario = await currentUser();
  const idUsuario = Number(usuario?.id_usuario);

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...payload,
        idUsuarioUltimaActualizacion: idUsuario,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message:
          data.message || "Error al actualizar la categoría de evidencia",
        error: true,
      };
    }

    return {
      data,
      message: "Categoría de evidencia actualizada correctamente",
    };
  } catch (error) {
    console.log("❌ Error al procesar la petición:", error);
    return {
      message: "Error al actualizar la categoría de evidencia",
      error: true,
    };
  }
}

export async function deleteCategoriaEvidencia(id: number): Promise<{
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
        message: data.message || "Error al eliminar la categoría de evidencia",
        error: true,
      };
    }

    return {
      message: "Categoría de evidencia eliminada correctamente",
    };
  } catch (error) {
    console.log("❌ Error al procesar la petición:", error);
    return {
      message: "Error al eliminar la categoría de evidencia",
      error: true,
    };
  }
}
