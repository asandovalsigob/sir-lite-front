"use server";

import { IGetTipoInfraccionResponse, ICreateTipoInfraccion, IUpdateTipoInfraccion } from "@/interfaces/tiposInfraccionInterface";
import { currentToken, currentUser } from "@/lib/auth";

const API_URL = process.env.API_URL;

export async function getTiposInfraccion(page: number = 1, pageSize: number = 10): Promise<{
  data?: IGetTipoInfraccionResponse[];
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

    const response = await fetch(`${API_URL}/tipos-infraccion?${params.toString()}`, {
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
        message: data.message || 'Error al obtener los tipos de infracción',
        error: true
      };
    }

    const responseData = data.data || {};
    const tiposInfraccion = responseData.tiposInfraccion || [];
    const pagination = responseData.pagination || { total: 0 };

    return {
      data: tiposInfraccion,
      total: pagination.total,
      page: pagination.currentPage || page,
      pageSize: pagination.pageSize || pageSize,
      message: 'Tipos de infracción obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getTipoInfraccionById(id: number): Promise<{
  data?: IGetTipoInfraccionResponse;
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
    const response = await fetch(`${API_URL}/tipos-infraccion/${id}`, {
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
        message: data.message || 'Error al obtener el tipo de infracción',
        error: true
      };
    }

    return {
      data,
      message: 'Tipo de infracción obtenido correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function createTipoInfraccion(
  tipoInfraccion: ICreateTipoInfraccion
): Promise<{
  data?: IGetTipoInfraccionResponse;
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
  const usuario = await currentUser();
  const idUsuarioCreacion = Number(usuario?.id_user || usuario?.id_usuario || 0);

  try {
    const response = await fetch(`${API_URL}/tipos-infraccion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        ...tipoInfraccion,
        idUsuarioCreacion
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear el tipo de infracción',
        error: true
      };
    }

    return {
      data,
      message: 'Tipo de infracción creado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al crear el tipo de infracción',
      error: true
    };
  }
}

export async function updateTipoInfraccion(
  id: number,
  tipoInfraccion: IUpdateTipoInfraccion
): Promise<{
  data?: IGetTipoInfraccionResponse;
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
    const response = await fetch(`${API_URL}/tipos-infraccion/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(tipoInfraccion)
    });
    const data = await response.json();
    if (!response.ok) {
      return {
        message: data.message || 'Error al actualizar el tipo de infracción',
        error: true
      };
    }

    return {
      data,
      message: 'Tipo de infracción actualizado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al actualizar el tipo de infracción',
      error: true
    };
  }
}

export async function deleteTipoInfraccion(
  id: number
): Promise<{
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
    const response = await fetch(`${API_URL}/tipos-infraccion/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al eliminar el tipo de infracción',
        error: true
      };
    }

    return {
      message: 'Tipo de infracción eliminado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al eliminar el tipo de infracción',
      error: true
    };
  }
}
