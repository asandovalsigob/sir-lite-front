"use server";

import { currentToken } from "@/lib/auth";
import { IMarca, ICreateMarca, IUpdateMarca, IDeleteMarcaResponse } from "@/interfaces/marcasVehicularInterface";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "marcas-vehiculo";

// READ - Obtener todas las marcas activas
export async function getMarcasActivas(): Promise<{
  data?: IMarca[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: "Error de configuración", error: true };

  const token = await currentToken();
  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}`, {
      method: "GET",
      headers: { 
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json" 
      },
      cache: "no-store",
    });

    const data = await response.json();
    if (!response.ok) return { message: data.message || "Error al obtener marcas", error: true };

    // Filtrar solo marcas activas
    const marcasActivas = Array.isArray(data) 
      ? data.filter((m: IMarca) => m.activo === true)
      : data.data?.filter((m: IMarca) => m.activo === true) || [];

    return { data: marcasActivas, message: "Éxito" };
  } catch (error) {
    console.error("❌ Error en getMarcasActivas:", error);
    return { message: "Error al obtener marcas", error: true };
  }
}

// READ - Obtener marca por ID
export async function getMarcaById(idMarca: string): Promise<{
  data?: IMarca;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: "Error de configuración", error: true };

  const token = await currentToken();
  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${idMarca}`, {
      method: "GET",
      headers: { 
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      cache: "no-store",
    });

    const data = await response.json();
    if (!response.ok) return { message: data.message || "Error al obtener marca", error: true };

    return { data: data.data || data, message: "Éxito" };
  } catch (error) {
    console.error("❌ Error en getMarcaById:", error);
    return { message: "Error al obtener marca", error: true };
  }
}

// CREATE - Crear nueva marca
export async function createMarca(payload: ICreateMarca): Promise<{
  data?: IMarca;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: "Error de configuración", error: true };

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}`, {
      method: "POST",
      headers: { 
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json" 
      },
      body: JSON.stringify({
        ...payload,
        activo: payload.activo ?? true,
      }),
    });

    const data = await response.json();
    if (!response.ok) return { message: data.message || "Error al crear marca", error: true };

    return { data: data.data || data, message: data.message || "Marca creada correctamente" };
  } catch (error) {
    console.error("❌ Error en createMarca:", error);
    return { message: "Error al crear marca", error: true };
  }
}

// UPDATE - Actualizar marca
export async function updateMarca(idMarca: string, payload: IUpdateMarca): Promise<{
  data?: IMarca;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: "Error de configuración", error: true };

  const token = await currentToken();
  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${idMarca}`, {
      method: "PATCH",
      headers: { 
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) return { message: data.message || "Error al actualizar marca", error: true };

    return { data: data.data || data, message: data.message || "Marca actualizada correctamente" };
  } catch (error) {
    console.error("❌ Error en updateMarca:", error);
    return { message: "Error al actualizar marca", error: true };
  }
}

// DELETE - Desactivar marca (soft delete)
export async function deleteMarca(idMarca: string): Promise<{
  data?: IDeleteMarcaResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: "Error de configuración", error: true };

  const token = await currentToken();
  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${idMarca}`, {
      method: "DELETE",
      headers: { 
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
    });

    const data = await response.json();
    if (!response.ok) return { message: data.message || "Error al eliminar marca", error: true };

    return { data, message: data.message || "Marca eliminada correctamente" };
  } catch (error) {
    console.error("❌ Error en deleteMarca:", error);
    return { message: "Error al eliminar marca", error: true };
  }
}
