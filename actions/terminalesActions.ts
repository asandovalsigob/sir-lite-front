"use server";

import { IGetTerminalResponse, ICreateTerminal, IUpdateTerminal } from "@/interfaces/terminalesInterface";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "terminales";

export async function getTerminales(page: number = 1, pageSize: number = 10): Promise<{
  data?: IGetTerminalResponse[];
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
        message: data.message || 'Error al obtener las terminales',
        error: true
      };
    }

    return {
      data: data.data?.terminales || data.terminales || data.data || [],
      total: data.data?.pagination?.total || data.pagination?.total || 0,
      page: page,
      pageSize: pageSize,
      message: 'Terminales obtenidas correctamente'
    };
  } catch (error) {
    console.log('❌ Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getTerminalById(id: number): Promise<{
  data?: IGetTerminalResponse;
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
        message: data.message || 'Error al obtener la terminal',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: 'Terminal obtenida correctamente'
    };
  } catch (error) {
    console.log('❌ Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function createTerminal(
  terminal: ICreateTerminal
): Promise<{
  data?: IGetTerminalResponse;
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
      body: JSON.stringify({ ...terminal, idUsuarioCreacion: idUsuario })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear la terminal',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: 'Terminal creada correctamente'
    };
  } catch (error) {
    console.log('❌ Error al procesar la petición:', error);
    return {
      message: 'Error al crear la terminal',
      error: true
    };
  }
}

export async function updateTerminal(
  id: number,
  terminal: IUpdateTerminal
): Promise<{
  data?: IGetTerminalResponse;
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
      body: JSON.stringify({ ...terminal, idUsuarioUltimaActualizacion: idUsuario })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al actualizar la terminal',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: 'Terminal actualizada correctamente'
    };
  } catch (error) {
    console.log('❌ Error al procesar la petición:', error);
    return {
      message: 'Error al actualizar la terminal',
      error: true
    };
  }
}

export async function deleteTerminal(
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
        message: data.message || 'Error al eliminar la terminal',
        error: true
      };
    }

    return {
      message: 'Terminal eliminada correctamente'
    };
  } catch (error) {
    console.log('❌ Error al procesar la petición:', error);
    return {
      message: 'Error al eliminar la terminal',
      error: true
    };
  }
}
