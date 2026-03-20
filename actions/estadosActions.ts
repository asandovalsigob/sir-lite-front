"use server";

import { IGetEstadoResponse, ICreateEstado, IUpdateEstado } from "@/interfaces/estadosInterface";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "estados";

export async function getEstados(page: number = 1, pageSize: number = 50, search?: string, claveEstado?: string, activo?: boolean): Promise<{
  data?: IGetEstadoResponse[];
  total?: number;
  page?: number;
  pageSize?: number;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log('❌ Error: API_URL no está configurada');
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(pageSize)  // Backend usa 'limit' en lugar de 'pageSize'
    });

    if (search) params.append('search', search);
    if (claveEstado) params.append('claveEstado', claveEstado);
    if (activo !== undefined) params.append('activo', String(activo));

    const response = await fetch(`${API_URL}/${BASE_ROUTE}?${params.toString()}`, {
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
        message: data.message || 'Error al obtener los estados',
        error: true
      };
    }

    return {
      data: data.data || [],
      total: data.meta?.total || 0,
      page: data.meta?.page || page,
      pageSize: data.meta?.limit || pageSize,
      message: 'Estados obtenidos correctamente'
    };
  } catch (error) {
    console.log('❌ Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getEstadoById(id: number): Promise<{
  data?: IGetEstadoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log('❌ Error: API_URL no está configurada');
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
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
        message: data.message || 'Error al obtener el estado',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: 'Estado obtenido correctamente'
    };
  } catch (error) {
    console.log('❌ Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function createEstado(
  estado: ICreateEstado
): Promise<{
  data?: IGetEstadoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log('❌ Error: API_URL no está configurada');
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(estado)
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear el estado',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: 'Estado creado correctamente'
    };
  } catch (error) {
    console.log('❌ Error al procesar la petición:', error);
    return {
      message: 'Error al crear el estado',
      error: true
    };
  }
}

export async function updateEstado(
  id: number,
  estado: IUpdateEstado
): Promise<{
  data?: IGetEstadoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log('❌ Error: API_URL no está configurada');
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(estado)
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al actualizar el estado',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: 'Estado actualizado correctamente'
    };
  } catch (error) {
    console.log('❌ Error al procesar la petición:', error);
    return {
      message: 'Error al actualizar el estado',
      error: true
    };
  }
}

export async function toggleEstadoActivo(
  id: number
): Promise<{
  data?: IGetEstadoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log('❌ Error: API_URL no está configurada');
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}/toggle-activo`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al cambiar el estado',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: 'Estado actualizado correctamente'
    };
  } catch (error) {
    console.log('❌ Error al procesar la petición:', error);
    return {
      message: 'Error al cambiar el estado',
      error: true
    };
  }
}

export async function deleteEstado(
  id: number
): Promise<{
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log('❌ Error: API_URL no está configurada');
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al eliminar el estado',
        error: true
      };
    }

    return {
      message: 'Estado eliminado correctamente'
    };
  } catch (error) {
    console.log('❌ Error al procesar la petición:', error);
    return {
      message: 'Error al eliminar el estado',
      error: true
    };
  }
}
