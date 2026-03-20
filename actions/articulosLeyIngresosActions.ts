"use server";

import { IGetArticuloLeyResponse, ICreateArticuloLey, IUpdateArticuloLey } from "@/interfaces/articulosLeyIngresosInterfaces";
import { currentToken, currentUser } from "@/lib/auth";

const API_URL = process.env.API_URL;

export async function getArticulosLeyIngresos(page: number = 1, pageSize: number = 10): Promise<{
  data?: IGetArticuloLeyResponse[];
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

    const response = await fetch(`${API_URL}/articulos-ley-ingresos?${params.toString()}`, {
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
        message: data.message || 'Error al obtener los artículos de ley de ingresos',
        error: true
      };
    }

    return {
      data: Array.isArray(data) ? data : data.data || data,
      total: data.total || (Array.isArray(data) ? data.length : 0),
      page: data.page || page,
      pageSize: data.pageSize || pageSize,
      message: 'Artículos obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getArticuloLeyById(id: string): Promise<{
  data?: IGetArticuloLeyResponse;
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
    const response = await fetch(`${API_URL}/articulos-ley-ingresos/${id}`, {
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
        message: data.message || 'Error al obtener el artículo',
        error: true
      };
    }

    return {
      data,
      message: 'Artículo obtenido correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function createArticuloLey(
  articulo: Omit<ICreateArticuloLey, 'idUsuarioCreacion'> & { idLeyIngresos?: string | number }
): Promise<{
  data?: IGetArticuloLeyResponse;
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
    const response = await fetch(`${API_URL}/articulos-ley-ingresos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        ...articulo,
        idLeyIngresos: Number(articulo.idLeyIngresos),
        idUsuarioCreacion
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear el artículo',
        error: true
      };
    }

    return {
      data,
      message: 'Artículo creado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al crear el artículo',
      error: true
    };
  }
}

export async function updateArticuloLey(
  id: number,
  articulo: Omit<IUpdateArticuloLey, 'idUsuarioUltimaActualizacion'> & { idLeyIngresos?: string | number }
): Promise<{
  data?: IGetArticuloLeyResponse;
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
  const idUsuarioUltimaActualizacion = Number(usuario?.id_user || usuario?.id_usuario || 0);

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payload: any = {
      ...articulo,
      idUsuarioUltimaActualizacion
    };
    
    // Convertir idLeyIngresos a number si es string
    if (articulo.idLeyIngresos !== undefined) {
      payload.idLeyIngresos = Number(articulo.idLeyIngresos);
    }

    const response = await fetch(`${API_URL}/articulos-ley-ingresos/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al actualizar el artículo',
        error: true
      };
    }

    return {
      data,
      message: 'Artículo actualizado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al actualizar el artículo',
      error: true
    };
  }
}

export async function deleteArticuloLey(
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
    const response = await fetch(`${API_URL}/articulos-ley-ingresos/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al eliminar el artículo',
        error: true
      };
    }

    return {
      message: 'Artículo eliminado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al eliminar el artículo',
      error: true
    };
  }
}
