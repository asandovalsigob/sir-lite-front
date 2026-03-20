"use server";

import { currentToken } from "@/lib/auth";
import { IColor, ICreateColor, IUpdateColor, IDeleteColorResponse } from "@/interfaces/coloresVehicularInterface";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "colores-vehiculo";

// READ - Obtener todos los colores activos
export async function getColoresActivos(): Promise<{
  data?: IColor[];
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
    if (!response.ok) return { message: data.message || "Error al obtener colores", error: true };

    // Filtrar solo colores activos
    const coloresActivos = Array.isArray(data) 
      ? data.filter((c: IColor) => c.activo === true)
      : data.data?.filter((c: IColor) => c.activo === true) || [];

    return { data: coloresActivos, message: "Éxito" };
  } catch (error) {
    console.error("❌ Error en getColoresActivos:", error);
    return { message: "Error al obtener colores", error: true };
  }
}

// READ - Obtener color por ID
export async function getColorById(idColor: string): Promise<{
  data?: IColor;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: "Error de configuración", error: true };

  const token = await currentToken();
  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${idColor}`, {
      method: "GET",
      headers: { 
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      cache: "no-store",
    });

    const data = await response.json();
    if (!response.ok) return { message: data.message || "Error al obtener color", error: true };

    return { data: data.data || data, message: "Éxito" };
  } catch (error) {
    console.error("❌ Error en getColorById:", error);
    return { message: "Error al obtener color", error: true };
  }
}

// CREATE - Crear nuevo color
export async function createColor(payload: ICreateColor): Promise<{
  data?: IColor;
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
    if (!response.ok) return { message: data.message || "Error al crear color", error: true };

    return { data: data.data || data, message: data.message || "Color creado correctamente" };
  } catch (error) {
    console.error("❌ Error en createColor:", error);
    return { message: "Error al crear color", error: true };
  }
}

// UPDATE - Actualizar color
export async function updateColor(idColor: string, payload: IUpdateColor): Promise<{
  data?: IColor;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: "Error de configuración", error: true };

  const token = await currentToken();
  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${idColor}`, {
      method: "PATCH",
      headers: { 
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok) return { message: data.message || "Error al actualizar color", error: true };

    return { data: data.data || data, message: data.message || "Color actualizado correctamente" };
  } catch (error) {
    console.error("❌ Error en updateColor:", error);
    return { message: "Error al actualizar color", error: true };
  }
}

// DELETE - Desactivar color (soft delete)
export async function deleteColor(idColor: string): Promise<{
  data?: IDeleteColorResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: "Error de configuración", error: true };

  const token = await currentToken();
  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${idColor}`, {
      method: "DELETE",
      headers: { 
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
    });

    const data = await response.json();
    if (!response.ok) return { message: data.message || "Error al eliminar color", error: true };

    return { data, message: data.message || "Color eliminado correctamente" };
  } catch (error) {
    console.error("❌ Error en deleteColor:", error);
    return { message: "Error al eliminar color", error: true };
  }
}
