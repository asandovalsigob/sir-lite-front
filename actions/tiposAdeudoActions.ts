"use server";

import { IGetTipoAdeudoResponse, ICreateTipoAdeudo, IUpdateTipoAdeudo } from "@/interfaces/tiposAdeudoInterfaces";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "tipos-adeudo";

export async function getTiposAdeudo(page: number = 1, pageSize: number = 10): Promise<{
  data?: IGetTipoAdeudoResponse[];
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
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize)
    });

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
        message: data.message || 'Error al obtener los tipos de adeudo',
        error: true
      };
    }

    return {
      data: Array.isArray(data) ? data : data.data || data,
      total: data.total || (Array.isArray(data) ? data.length : 0),
      page: data.page || page,
      pageSize: data.pageSize || pageSize,
      message: 'Tipos de adeudo obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getTipoAdeudoById(id: string): Promise<{
  data?: IGetTipoAdeudoResponse;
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
        message: data.message || 'Error al obtener el tipo de adeudo',
        error: true
      };
    }

    return {
      data,
      message: 'Tipo de adeudo obtenido correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

// CREATE
export async function createTipoAdeudo(
  payload: Omit<ICreateTipoAdeudo, 'idUsuarioCreacion'>
): Promise<{
  data?: IGetTipoAdeudoResponse;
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
  const { currentUser } = await import("@/lib/auth");
  const usuario = await currentUser();
  const idUsuario = Number(usuario?.id_user || usuario?.id_usuario || 0);

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ ...payload, idUsuarioCreacion: idUsuario })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear el tipo de adeudo',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: data.message || 'Tipo de adeudo creado correctamente'
    };
  } catch (error) {
    console.log('❌ Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

// UPDATE
export async function updateTipoAdeudo(
  id: number,
  payload: Omit<IUpdateTipoAdeudo, 'idUsuarioUltimaActualizacion'>
): Promise<{
  data?: IGetTipoAdeudoResponse;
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
  const { currentUser } = await import("@/lib/auth");
  const usuario = await currentUser();
  const idUsuario = Number(usuario?.id_user || usuario?.id_usuario || 0);

  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ ...payload, idUsuarioUltimaActualizacion: idUsuario })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al actualizar el tipo de adeudo',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: data.message || 'Tipo de adeudo actualizado correctamente'
    };
  } catch (error) {
    console.log('❌ Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

// DELETE - Soft delete (desactivación)
export async function deleteTipoAdeudo(id: number): Promise<{
  data?: IGetTipoAdeudoResponse;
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
        message: data.message || 'Error al eliminar el tipo de adeudo',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: data.message || 'Tipo de adeudo eliminado correctamente'
    };
  } catch (error) {
    console.log('❌ Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}
