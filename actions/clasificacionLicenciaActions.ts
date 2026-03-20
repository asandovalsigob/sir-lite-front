"use server";

import { IGetClasificacionLicenciaResponse, ICreateClasificacionLicencia, IUpdateClasificacionLicencia } from "@/interfaces/clasificacionLicenciaInterfaces";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "clasificacion-licencia";

// READ - Listar con paginación
export async function getClasificacionLicencias(page: number = 1, pageSize: number = 10): Promise<{
  data?: IGetClasificacionLicenciaResponse[];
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
    const response = await fetch(`${API_URL}/${BASE_ROUTE}`, {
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
        message: data.message || 'Error al obtener las clasificaciones de licencia',
        error: true
      };
    }

    const clasificaciones = Array.isArray(data) ? data : data.data;
    
    return {
      data: clasificaciones,
      total: clasificaciones.length,
      page,
      pageSize,
      message: 'Clasificaciones obtenidas correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

// READ - Obtener por ID
export async function getClasificacionLicenciaById(id: number): Promise<{
  data?: IGetClasificacionLicenciaResponse;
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
        message: data.message || 'Error al obtener la clasificación de licencia',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: 'Clasificación obtenida correctamente'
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
export async function createClasificacionLicencia(
  payload: ICreateClasificacionLicencia
): Promise<{
  data?: IGetClasificacionLicenciaResponse;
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
    const response = await fetch(`${API_URL}/${BASE_ROUTE}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear la clasificación de licencia',
        error: true
      };
    }

    return {
      data: data,
      message: 'Clasificación de licencia creada correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

// UPDATE
export async function updateClasificacionLicencia(
  id: number,
  payload: IUpdateClasificacionLicencia
): Promise<{
  data?: IGetClasificacionLicenciaResponse;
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
        message: data.message || 'Error al actualizar la clasificación de licencia',
        error: true
      };
    }

    return {
      data: data,
      message: 'Clasificación de licencia actualizada correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

// DELETE - Soft delete (desactivación)
export async function deleteClasificacionLicencia(id: number): Promise<{
  data?: IGetClasificacionLicenciaResponse;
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
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al eliminar la clasificación de licencia',
        error: true
      };
    }

    return {
      data: data.clasificacion,
      message: data.message || 'Clasificación de licencia desactivada correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}
