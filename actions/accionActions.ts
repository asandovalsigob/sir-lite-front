'use server';

import { currentToken } from '@/lib/auth';
import {
  IAccion,
  IAccionWithCount,
  IAccionWithDetails,
  ICreateAccion,
  IUpdateAccion,
  IDuplicateAccion,
  IDeleteAccionResponse,
  IAccionEstadisticas
} from '@/interfaces/accionInterfaces';

const API_URL = process.env.API_URL;

export async function getAcciones(): Promise<{
  data?: IAccionWithCount[];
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
    const response = await fetch(`${API_URL}/acciones`, {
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
        message: data.message || 'Error al obtener las acciones',
        error: true
      };
    }

    return {
      data: data.data,
      message: 'Acciones obtenidas correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getAccionById(id: number): Promise<{
  data?: IAccionWithDetails;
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
    const response = await fetch(`${API_URL}/acciones/${id}`, {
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
        message: data.message || 'Error al obtener la acción',
        error: true
      };
    }

    return {
      data: data.data,
      message: 'Acción obtenida correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getAccionesEstadisticas(): Promise<{
  data?: IAccionEstadisticas;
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
    const response = await fetch(`${API_URL}/acciones/estadisticas`, {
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
        message: data.message || 'Error al obtener las estadísticas',
        error: true
      };
    }

    return {
      data: data.data,
      message: 'Estadísticas obtenidas correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getNivelesCriticidad(): Promise<{
  data?: string[];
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
    const response = await fetch(`${API_URL}/acciones/niveles-criticidad`, {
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
        message: data.message || 'Error al obtener los niveles de criticidad',
        error: true
      };
    }

    return {
      data: data.data,
      message: 'Niveles de criticidad obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function createAccion(
  accion: ICreateAccion
): Promise<{
  data?: IAccion;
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
    const response = await fetch(`${API_URL}/acciones`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(accion)
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear la acción',
        error: true
      };
    }

    return {
      data: data.data,
      message: 'Acción creada correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al crear la acción',
      error: true
    };
  }
}

export async function updateAccion(
  accion: IUpdateAccion
): Promise<{
  data?: IAccion;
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
    const response = await fetch(`${API_URL}/acciones/${accion.id_modulo_accion}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(accion)
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al actualizar la acción',
        error: true
      };
    }

    return {
      data: data.data,
      message: 'Acción actualizada correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al actualizar la acción',
      error: true
    };
  }
}

export async function duplicateAccion(
  duplicateData: IDuplicateAccion
): Promise<{
  data?: IAccion;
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
    const response = await fetch(`${API_URL}/acciones/${duplicateData.id_modulo_accion}/duplicar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        nuevoCodigo: duplicateData.nuevoCodigo,
        nuevoNombre: duplicateData.nuevoNombre
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al duplicar la acción',
        error: true
      };
    }

    return {
      data: data.data,
      message: 'Acción duplicada correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al duplicar la acción',
      error: true
    };
  }
}

export async function deleteAccion(
  id: number
): Promise<{
  data?: IDeleteAccionResponse;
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
    const response = await fetch(`${API_URL}/acciones/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al eliminar la acción',
        error: true
      };
    }

    return {
      data,
      message: data.message
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al eliminar la acción',
      error: true
    };
  }
}