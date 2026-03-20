'use server';

import { currentToken } from '@/lib/auth';
import {
  IPermiso,
  ICreatePermiso,
  IUpdatePermiso,
  IDeletePermisoResponse,
  IModulo,
  IPermisoMatriz
} from '@/interfaces/permisoInterfaces';

const API_URL = process.env.API_URL;

export async function getPermisos(params?: {
  id_rol?: string;
  categoria_modulo?: string;
}): Promise<{
  data?: IPermiso[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const url = new URL(`${API_URL}/permisos`);
    if (params?.id_rol) url.searchParams.append('id_rol', params.id_rol);
    if (params?.categoria_modulo) url.searchParams.append('categoria_modulo', params.categoria_modulo);

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Error al obtener los permisos', error: true };
    }

    return {
      data: Array.isArray(result.data) ? result.data : [],
      message: result.message || 'Permisos obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al obtener permisos:', error);
    return { message: 'Error al procesar la petición', error: true };
  }
}

export async function getPermisosByRol(rolId: number): Promise<{
  data?: IPermiso[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/permisos/rol/${rolId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Error al obtener los permisos del rol', error: true };
    }

    return {
      data: Array.isArray(result.data) ? result.data : [],
      message: result.message || 'Permisos del rol obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al obtener permisos del rol:', error);
    return { message: 'Error al procesar la petición', error: true };
  }
}

export async function getPermisoById(id: string): Promise<{
  data?: IPermiso;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/permisos/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Error al obtener el permiso', error: true };
    }

    return {
      data: result.data,
      message: result.message || 'Permiso obtenido correctamente'
    };
  } catch (error) {
    console.log('Error al obtener permiso:', error);
    return { message: 'Error al procesar la petición', error: true };
  }
}

export async function createPermiso(
  permiso: ICreatePermiso
): Promise<{
  data?: IPermiso;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/permisos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(permiso)
    });

    const result = await response.json();
    console.log("resultado crear: ", result)
    if (!response.ok) {
      return { message: result.message || 'Error al crear el permiso', error: true };
    }

    return {
      data: result.data,
      message: result.message || 'Permiso creado correctamente'
    };
  } catch (error) {
    console.log('Error al crear permiso:', error);
    return { message: 'Error al crear el permiso', error: true };
  }
}

export async function updatePermiso(
  permiso: IUpdatePermiso
): Promise<{
  data?: IPermiso;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/permisos/${permiso.id_permiso}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(permiso)
    });

    const result = await response.json();
    console.log("resultado update: ", result)
    if (!response.ok) {
      return { message: result.message || 'Error al actualizar el permiso', error: true };
    }

    return {
      data: result.data,
      message: result.message || 'Permiso actualizado correctamente'
    };
  } catch (error) {
    console.log('Error al actualizar permiso:', error);
    return { message: 'Error al actualizar el permiso', error: true };
  }
}

export async function deletePermiso(
  id: string
): Promise<{
  data?: IDeletePermisoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/permisos/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Error al eliminar el permiso', error: true };
    }

    return {
      data: result.data,
      message: result.message
    };
  } catch (error) {
    console.log('Error al eliminar permiso:', error);
    return { message: 'Error al eliminar el permiso', error: true };
  }
}

export async function getModulos(): Promise<{
  data?: IModulo[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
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

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Error al obtener los módulos', error: true };
    }

    return {
      data: Array.isArray(result.data) ? result.data : [],
      message: result.message || 'Módulos obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al obtener módulos:', error);
    return { message: 'Error al procesar la petición', error: true };
  }
}

export async function getMatrizPermisos(): Promise<{
  data?: IPermisoMatriz;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/permisos/matriz-permisos`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Error al obtener la matriz de permisos', error: true };
    }

    return {
      data: result.data,
      message: result.message || 'Matriz de permisos obtenida correctamente'
    };
  } catch (error) {
    console.log('Error al obtener matriz de permisos:', error);
    return { message: 'Error al procesar la petición', error: true };
  }

}