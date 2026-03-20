"use server";

import { IGetUsoVehiculoResponse, ICreateUsoVehiculo, IUpdateUsoVehiculo } from "@/interfaces/usosVehiculoInterface";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "usos-vehiculo";

export async function getUsosVehiculo(page: number = 1, pageSize: number = 10): Promise<{
  data?: IGetUsoVehiculoResponse[];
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

    const response = await fetch(`${API_URL}/${BASE_ROUTE}?${params.toString()}`, {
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
        message: data.message || 'Error al obtener los usos de vehículo',
        error: true
      };
    }

    return {
      data: data.data || data,
      total: data.meta?.total || data.total,
      page: data.meta?.page || page,
      pageSize: data.meta?.limit || pageSize,
      message: 'Usos de vehículo obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getUsoVehiculoById(id: number): Promise<{
  data?: IGetUsoVehiculoResponse;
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
        message: data.message || 'Error al obtener el uso de vehículo',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: 'Uso de vehículo obtenido correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function createUsoVehiculo(
  payload: ICreateUsoVehiculo
): Promise<{
  data?: IGetUsoVehiculoResponse;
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
    const response = await fetch(`${API_URL}/${BASE_ROUTE}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ ...payload, idUsuarioCreacion: idUsuario })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear el uso de vehículo',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: 'Uso de vehículo creado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al crear el uso de vehículo',
      error: true
    };
  }
}

export async function updateUsoVehiculo(
  id: number,
  payload: IUpdateUsoVehiculo
): Promise<{
  data?: IGetUsoVehiculoResponse;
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
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ ...payload, idUsuarioUltimaActualizacion: idUsuario })
    });
    const data = await response.json();
    if (!response.ok) {
      return {
        message: data.message || 'Error al actualizar el uso de vehículo',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: 'Uso de vehículo actualizado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al actualizar el uso de vehículo',
      error: true
    };
  }
}

export async function deleteUsoVehiculo(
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
        message: data.message || 'Error al eliminar el uso de vehículo',
        error: true
      };
    }

    return {
      message: 'Uso de vehículo eliminado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al eliminar el uso de vehículo',
      error: true
    };
  }
}
