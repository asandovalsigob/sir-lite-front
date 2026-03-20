"use server";

import { IUsuarioActivo } from "@/interfaces/usuarioActivoInterface";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;

export async function getUsuariosActivos(
  page: number = 1,
  pageSize: number = 10,
  searchParams?: {
    numero_empleado?: string;
    email?: string;
    nombre?: string;
  }
): Promise<{
  data?: IUsuarioActivo[];
  total?: number;
  page?: number;
  pageSize?: number;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log('Error: API_URL no está configurada');
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    // Construir query params
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize)
    });

    // Agregar parámetros de búsqueda si existen
    if (searchParams?.numero_empleado) {
      params.append('numero_empleado', searchParams.numero_empleado);
    }
    if (searchParams?.email) {
      params.append('email', searchParams.email);
    }
    if (searchParams?.nombre) {
      params.append('nombre', searchParams.nombre);
    }

    const response = await fetch(`${API_URL}/usuarios?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al obtener los usuarios activos',
        error: true
      };
    }

    return {
      data: Array.isArray(data) ? data : data.data || [],
      total: data.total,
      page: data.page || page,
      pageSize: data.pageSize || pageSize,
      message: 'Usuarios activos obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}
