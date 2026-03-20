"use server";

import { IGetMetodoPagoResponse, ICreateMetodoPago, IUpdateMetodoPago } from "@/interfaces/infracciones/metodosPagoInterface";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;

export async function getMetodosPago(page: number = 1, pageSize: number = 10, codigo?: string, nombre?: string, activo?: boolean): Promise<{
  data?: IGetMetodoPagoResponse[];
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

    if (codigo) params.append('codigo', codigo);
    if (nombre) params.append('nombre', nombre);
    if (activo !== undefined) params.append('activo', String(activo));

    const response = await fetch(`${API_URL}/metodos-pago?${params.toString()}`, {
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
        message: data.message || 'Error al obtener los métodos de pago',
        error: true
      };
    }

    return {
      data: data.data || data,
      total: data.total,
      page: data.page || page,
      pageSize: data.pageSize || pageSize,
      message: 'Métodos de pago obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getMetodoPagoById(id: number): Promise<{
  data?: IGetMetodoPagoResponse;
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
    const response = await fetch(`${API_URL}/metodos-pago/${id}`, {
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
        message: data.message || 'Error al obtener el método de pago',
        error: true
      };
    }

    return {
      data,
      message: 'Método de pago obtenido correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function createMetodoPago(
  metodoPago: ICreateMetodoPago
): Promise<{
  data?: IGetMetodoPagoResponse;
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
    const response = await fetch(`${API_URL}/metodos-pago`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ ...metodoPago, idUsuarioCreacion: idUsuario })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear el método de pago',
        error: true
      };
    }

    return {
      data,
      message: 'Método de pago creado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al crear el método de pago',
      error: true
    };
  }
}

export async function updateMetodoPago(
  id: number,
  metodoPago: IUpdateMetodoPago
): Promise<{
  data?: IGetMetodoPagoResponse;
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
    const response = await fetch(`${API_URL}/metodos-pago/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ ...metodoPago, idUsuarioUltimaActualizacion: idUsuario })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      return {
        message: data.message || 'Error al actualizar el método de pago',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: 'Método de pago actualizado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al actualizar el método de pago',
      error: true
    };
  }
}

export async function deleteMetodoPago(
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
    const response = await fetch(`${API_URL}/metodos-pago/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al eliminar el método de pago',
        error: true
      };
    }

    return {
      message: 'Método de pago eliminado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al eliminar el método de pago',
      error: true
    };
  }
}
