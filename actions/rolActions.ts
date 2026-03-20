'use server';

import { currentToken } from '@/lib/auth';
import {
  IRol,
  IRolWithDetails,
  ICreateRol,
  IUpdateRol,
  IDeleteRolResponse
} from '@/interfaces/rolInterfaces';

interface UserRolesPermission {
  id_permiso: string;
  id_rol: string;
  id_modulo_accion: string;
  permitido: boolean;
  limitacion_monetaria: number | null;
  limitacion_horario: Record<string, unknown>;
  limitacion_territorial: Record<string, unknown>;
  requiere_autorizacion: boolean;
  nivel_autorizacion_requerido: string | null;
  condiciones_especiales: Record<string, unknown>;
  activo: boolean;
  fecha_creacion: string;
  modulo_acciones: {
    id_modulo_accion: string;
    id_modulo: string;
    codigo: string;
    nombre: string;
    descripcion: string;
    requiere_autorizacion: boolean;
    nivel_criticidad: string;
    orden_visualizacion: number;
    activo: boolean;
  };
}

interface UserRolesObject {
  id_usuario_rol: string;
  id_usuario: string;
  id_rol: string;
  prioridad_usuario: number;
  es_rol_principal: boolean;
  id_horario_especifico: string | null;
  contexto_especifico: Record<string, unknown>;
  fecha_inicio: string;
  fecha_fin: string | null;
  limites_personalizados: Record<string, unknown>;
  activo: boolean;
  fecha_asignacion: string;
  autorizado_por: string | null;
  roles: IRol & { permisos: UserRolesPermission[] };
}

interface UserRolesAndPermissions {
  usuario: {
    id_usuario: string;
    nombre_usuario: string;
    email: string;
    nombre: string;
    apellido_paterno: string;
    apellido_materno: string;
    activo: boolean;
  };
  roles: UserRolesObject[];
  totalRoles: number;
  totalPermisos: number;
}

const API_URL = process.env.API_URL;

export async function getRoles(): Promise<{
  data?: IRol[];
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
    const response = await fetch(`${API_URL}/roles`, {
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
        message: data.message || 'Error al obtener los roles',
        error: true
      };
    }

    return {
      data,
      message: 'Roles obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getRolesActivos(): Promise<{
  data?: IRol[];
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
    const response = await fetch(`${API_URL}/roles/activos`, {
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
        message: data.message || 'Error al obtener roles activos',
        error: true
      };
    }

    return {
      data,
      message: 'Roles activos obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getRolById(id: number): Promise<{
  data?: IRolWithDetails;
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
    const response = await fetch(`${API_URL}/roles/${id}`, {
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
        message: data.message || 'Error al obtener el rol',
        error: true
      };
    }

    return {
      data,
      message: 'Rol obtenido correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}


export async function createRol(
  rol: ICreateRol
): Promise<{
  data?: IRol;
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
    const response = await fetch(`${API_URL}/roles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(rol)
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear el rol',
        error: true
      };
    }

    return {
      data,
      message: 'Rol creado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al crear el rol',
      error: true
    };
  }
}

export async function updateRol(
  rol: IUpdateRol
): Promise<{
  data?: IRol;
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
    const response = await fetch(`${API_URL}/roles/${rol.id_rol}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(rol)
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al actualizar el rol',
        error: true
      };
    }

    return {
      data,
      message: 'Rol actualizado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al actualizar el rol',
      error: true
    };
  }
}

export async function deleteRol(
  id: number
): Promise<{
  data?: IDeleteRolResponse;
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
    const response = await fetch(`${API_URL}/roles/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al eliminar el rol',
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
      message: 'Error al eliminar el rol',
      error: true
    };
  }
}

export async function getRolCategorias(): Promise<{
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
    const response = await fetch(`${API_URL}/roles/categorias`, {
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
        message: data.message || 'Error al obtener las categorías',
        error: true
      };
    }

    return {
      data,
      message: 'Categorías obtenidas correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getRolesDepartamentos(): Promise<{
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
    const response = await fetch(`${API_URL}/roles/departamentos`, {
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

export async function getRolesNiveles(): Promise<{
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
    const response = await fetch(`${API_URL}/roles/niveles`, {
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
        message: data.message || 'Error al obtener los niveles',
        error: true
      };
    }

    return {
      data,
      message: 'Niveles obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export const getUserRolesAndPermissionsById = async (id_usuario: string): Promise<UserRolesAndPermissions> => {
  try {
    const token = await currentToken();
    const response = await fetch(`${API_URL}/usuarios/${id_usuario}/roles-permisos`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });
    if (!response.ok) {
      throw new Error("Error fetching user roles and permissions");
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error getting user roles and permissions by ID:", error);
    return { 
      usuario: {
        id_usuario: '',
        nombre_usuario: '',
        email: '',
        nombre: '',
        apellido_paterno: '',
        apellido_materno: '',
        activo: false
      },
      roles: [], 
      totalRoles: 0, 
      totalPermisos: 0 
    };
  }
};