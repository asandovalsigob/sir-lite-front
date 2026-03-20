'use server';

import { currentToken } from '@/lib/auth';
import {
  IModulo,
  ICreateModulo,
  IUpdateModulo,
  IDeleteModuloResponse
} from '@/interfaces/moduloInterfaces';
import { ApiResponse } from '@/interfaces/generalInterface';

const API_URL = process.env.API_URL;

export async function getModulos(): Promise<{
  data?: IModulo[];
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
    const response = await fetch(`${API_URL}/modulos`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    const apiResponse: ApiResponse<IModulo[]> = await response.json();

    if (apiResponse.status === 'error') {
      console.log('Error al obtener módulos:', apiResponse.errors);
      return {
        message: apiResponse.message ?? 'Error al obtener módulos',
        error: true
      };
    }

    return {
      data: apiResponse.data,
      message: apiResponse.message ?? 'Módulos obtenidos exitosamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al conectar con el servidor',
      error: true
    };
  }
}

export async function getModulosActivos(): Promise<{
  data?: IModulo[];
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
    const response = await fetch(`${API_URL}/modulos/activos`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    const apiResponse: ApiResponse<IModulo[]> = await response.json();

    if (apiResponse.status === 'error') {
      console.log('Error al obtener módulos activos:', apiResponse.errors);
      return {
        message: apiResponse.message ?? 'Error al obtener módulos activos',
        error: true
      };
    }

    return {
      data: apiResponse.data,
      message: apiResponse.message ?? 'Módulos activos obtenidos exitosamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al conectar con el servidor',
      error: true
    };
  }
}

export async function getModuloById(id: number): Promise<{
  data?: IModulo;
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
    const response = await fetch(`${API_URL}/modulos/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    const apiResponse: ApiResponse<IModulo> = await response.json();

    if (apiResponse.status === 'error') {
      console.log('Error al obtener módulo:', apiResponse.errors);
      return {
        message: apiResponse.message ?? 'Error al obtener módulo',
        error: true
      };
    }

    return {
      data: apiResponse.data,
      message: apiResponse.message ?? 'Módulo obtenido exitosamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al conectar con el servidor',
      error: true
    };
  }
}

export async function createModulo(
  modulo: ICreateModulo
): Promise<{
  data?: IModulo;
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
    const response = await fetch(`${API_URL}/modulos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(modulo)
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    const apiResponse: ApiResponse<IModulo> = await response.json();

    if (!apiResponse.data) {
      console.log('Error al crear módulo:', apiResponse.errors);
      return {
        message: apiResponse.message ?? 'Error al crear módulo',
        error: true
      };
    }

    return {
      data: apiResponse.data,
      message: apiResponse.message ?? 'Módulo creado exitosamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al conectar con el servidor',
      error: true
    };
  }
}

export async function updateModulo(
  id: number,
  modulo: IUpdateModulo
): Promise<{
  data?: IModulo;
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
    const response = await fetch(`${API_URL}/modulos/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(modulo)
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    const apiResponse: ApiResponse<IModulo> = await response.json();

    if (apiResponse.status === 'error') {
      console.log('Error al actualizar módulo:', apiResponse.errors);
      return {
        message: apiResponse.message ?? 'Error al actualizar módulo',
        error: true
      };
    }

    return {
      data: apiResponse.data,
      message: apiResponse.message ?? 'Módulo actualizado exitosamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al conectar con el servidor',
      error: true
    };
  }
}

export async function deleteModulo(
  id: number
): Promise<{
  data?: IDeleteModuloResponse;
  message: string;
  error?: boolean;
  statusCode?: number;
}> {
  if (!API_URL) {
    console.log('Error: API_URL no está configurada');
    return {
      message: 'Error de configuración del servidor',
      error: true,
      statusCode: 500
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/modulos/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true,
        statusCode: 500
      };
    }

    const apiResponse = await response.json();

    // Manejar error 409 Conflict (módulo tiene acciones activas)
    if (response.status === 409) {
      return {
        message: apiResponse.message ?? 'No se puede eliminar el módulo',
        error: true,
        statusCode: 409
      };
    }

    // Manejar otros errores
    if (apiResponse.error || apiResponse.status === 'error') {
      console.log('Error al eliminar módulo:', apiResponse.errors || apiResponse);
      return {
        message: apiResponse.message ?? 'Error al eliminar módulo',
        error: true,
        statusCode: response.status
      };
    }

    // Éxito - la respuesta tiene la estructura con "modulo" adentro
    return {
      data: apiResponse.modulo || apiResponse.data || apiResponse,
      message: apiResponse.message ?? 'Módulo eliminado exitosamente',
      statusCode: response.status,
      error: false
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al conectar con el servidor',
      error: true,
      statusCode: 0
    };
  }
}

export async function getModulosPorCategoria(): Promise<{
  data?: Record<string, IModulo[]>;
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
    const response = await fetch(`${API_URL}/modulos`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    const apiResponse: ApiResponse<IModulo[]> = await response.json();

    if (apiResponse.status === 'error') {
      console.log('Error al obtener módulos:', apiResponse.errors);
      return {
        message: apiResponse.message ?? 'Error al obtener módulos',
        error: true
      };
    }

    // Agrupar módulos por categoría
    const modulosPorCategoria: Record<string, IModulo[]> = {};
    if (apiResponse.data) {
      apiResponse.data.forEach((modulo) => {
        if (!modulosPorCategoria[modulo.categoria]) {
          modulosPorCategoria[modulo.categoria] = [];
        }
        modulosPorCategoria[modulo.categoria].push(modulo);
      });

      // Ordenar cada categoría por orden_visualizacion
      Object.keys(modulosPorCategoria).forEach((categoria) => {
        modulosPorCategoria[categoria].sort(
          (a, b) => a.orden_visualizacion - b.orden_visualizacion
        );
      });
    }

    return {
      data: modulosPorCategoria,
      message: apiResponse.message ?? 'Módulos obtenidos exitosamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al conectar con el servidor',
      error: true
    };
  }
}
