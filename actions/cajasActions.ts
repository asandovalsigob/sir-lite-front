"use server";

import { IGetCajaResponse, ICreateCaja, IUpdateCaja } from "@/interfaces/infracciones/cajasInterface";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;

export async function getCajas(
  page: number = 1,
  pageSize: number = 10,
  filters?: {
    activa?: boolean;
    tipoVentanilla?: string;
    nombre?: string;
    codigo?: string;
  }
): Promise<{
  data?: IGetCajaResponse[];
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

    if (filters?.activa !== undefined) {
      params.append('activa', String(filters.activa));
    }
    if (filters?.tipoVentanilla) {
      params.append('tipoVentanilla', filters.tipoVentanilla);
    }
    if (filters?.nombre) {
      params.append('nombre', filters.nombre);
    }
    if (filters?.codigo) {
      params.append('codigo', filters.codigo);
    }

    const response = await fetch(`${API_URL}/cajas?${params.toString()}`, {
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
        message: data.message || 'Error al obtener las cajas',
        error: true
      };
    }

    return {
      data: data.data || data,
      total: data.total,
      page: data.page || page,
      pageSize: data.pageSize || pageSize,
      message: 'Cajas obtenidas correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getCajaById(id: number): Promise<{
  data?: IGetCajaResponse;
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
    const response = await fetch(`${API_URL}/cajas/${id}`, {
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
        message: data.message || 'Error al obtener la caja',
        error: true
      };
    }

    return {
      data,
      message: 'Caja obtenida correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function createCaja(
  caja: ICreateCaja
): Promise<{
  data?: IGetCajaResponse;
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
  const { currentUser } = await import("@/lib/auth");
  const usuario = await currentUser();
  const idUsuario = Number(usuario?.id_user || usuario?.id_usuario || 0);

  try {
    const response = await fetch(`${API_URL}/cajas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ ...caja, idUsuarioCreacion: idUsuario })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear la caja',
        error: true
      };
    }

    return {
      data,
      message: 'Caja creada correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al crear la caja',
      error: true
    };
  }
}

export async function updateCaja(
  id: number,
  caja: IUpdateCaja
): Promise<{
  data?: IGetCajaResponse;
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
  const { currentUser } = await import("@/lib/auth");
  const usuario = await currentUser();
  const idUsuario = Number(usuario?.id_user || usuario?.id_usuario || 0);

  try {
    const response = await fetch(`${API_URL}/cajas/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ ...caja, idUsuarioUltimaActualizacion: idUsuario })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al actualizar la caja',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: 'Caja actualizada correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al actualizar la caja',
      error: true
    };
  }
}

export async function deleteCaja(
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
    const response = await fetch(`${API_URL}/cajas/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al eliminar la caja',
        error: true
      };
    }

    return {
      message: 'Caja eliminada correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al eliminar la caja',
      error: true
    };
  }
}
