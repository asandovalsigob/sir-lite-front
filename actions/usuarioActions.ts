'use server';

import {
  IUsuario,
  ICreateUsuario,
  IUpdateUsuario,
  IUsuarioWithCount,
  IUsuarioWithDetails,
  IUsuarioActivo
} from '@/interfaces/usuarioInterfaces';
import { currentToken } from '@/lib/auth';

const API_URL = process.env.API_URL;

export async function getUsuarios(
  page: number = 1, 
  pageSize: number = 10,
  search?: string,
  searchBy?: 'numero_empleado' | 'email' | 'nombre'
): Promise<{
  data?: IUsuarioWithCount[];
  total?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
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
      page: page.toString(),
      pageSize: pageSize.toString()
    });

    if (search && searchBy) {
      params.append('search', search);
      params.append('searchBy', searchBy);
    }

    const response = await fetch(`${API_URL}/usuarios?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        message: result.message || 'Error al obtener los usuarios',
        error: true
      };
    }

    return {
      data: result.data,
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
      totalPages: result.totalPages,
      message: 'Usuarios obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getUsuariosActivos(): Promise<IUsuarioActivo[]> {
  try {
    const token = await currentToken();

    const response = await fetch(`${API_URL}/usuarios/activos`, {
      cache: 'no-store',
      headers: {
        'Authorization': `Bearer ${token}`
      },
    });

    if (!response.ok) {
      throw new Error('Error al obtener usuarios activos');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching active usuarios:', error);
    return [];
  }
}

export async function getUsuarioById(id: number | string): Promise<{
  data?: IUsuarioWithDetails;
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
    const response = await fetch(`${API_URL}/usuarios/${id}`, {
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
        message: data.message || 'Error al obtener el usuario',
        error: true
      };
    }

    return {
      data,
      message: 'Usuario obtenido correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function createUsuario(
  usuario: ICreateUsuario
): Promise<{
  data?: IUsuario;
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
    const response = await fetch(`${API_URL}/usuarios`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(usuario)
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear el usuario',
        error: true
      };
    }

    return {
      data,
      message: 'Usuario creado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al crear el usuario',
      error: true
    };
  }
}

export async function updateUsuario(
  id: number | string,
  usuario: IUpdateUsuario
): Promise<{
  data?: IUsuario;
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
    const response = await fetch(`${API_URL}/usuarios/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(usuario)
    });
    const data = await response.json();
    if (!response.ok) {
      return {
        message: data.message || 'Error al actualizar el usuario',
        error: true
      };
    }

    return {
      data,
      message: 'Usuario actualizado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al actualizar el usuario',
      error: true
    };
  }
}

export async function deleteUsuario(
  id: number | string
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
    const response = await fetch(`${API_URL}/usuarios/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al eliminar el usuario',
        error: true
      };
    }

    return {
      message: data.message || 'Usuario eliminado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al eliminar el usuario',
      error: true
    };
  }
}

export async function getUsuariosDepartamentos(): Promise<{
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
    const response = await fetch(`${API_URL}/usuarios/departamentos`, {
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
        message: data.message || 'Error al obtener los departamentos',
        error: true
      };
    }

    return {
      data,
      message: 'Departamentos obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getUsuariosPuestos(): Promise<{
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
    const response = await fetch(`${API_URL}/usuarios/puestos`, {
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
        message: data.message || 'Error al obtener los puestos',
        error: true
      };
    }

    return {
      data,
      message: 'Puestos obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}