"use server";

import { IGetLeyIngresosResponse, ICreateLeyIngresos, IUpdateLeyIngresos } from "@/interfaces/leyIngresosInterfaces";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;

export async function getLeyesIngresos(page: number = 1, pageSize: number = 10): Promise<{
  data?: IGetLeyIngresosResponse[];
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

    const response = await fetch(`${API_URL}/ley-ingresos?${params.toString()}`, {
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
        message: data.message || 'Error al obtener las leyes de ingresos',
        error: true
      };
    }

    return {
      data: data.data || data,
      total: data.total,
      page: data.page || page,
      pageSize: data.pageSize || pageSize,
      message: 'Leyes de ingresos obtenidas correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getLeyIngresosById(id: string): Promise<{
  data?: IGetLeyIngresosResponse;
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
    const response = await fetch(`${API_URL}/ley-ingresos/${id}`, {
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
        message: data.message || 'Error al obtener la ley de ingresos',
        error: true
      };
    }

    return {
      data,
      message: 'Ley de ingresos obtenida correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function createLeyIngresos(
  leyIngresos: ICreateLeyIngresos
): Promise<{
  data?: IGetLeyIngresosResponse;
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
    const response = await fetch(`${API_URL}/ley-ingresos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(leyIngresos)
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear la ley de ingresos',
        error: true
      };
    }

    return {
      data,
      message: 'Ley de ingresos creada correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al crear la ley de ingresos',
      error: true
    };
  }
}

export async function updateLeyIngresos(
  id: string,
  leyIngresos: IUpdateLeyIngresos
): Promise<{
  data?: IGetLeyIngresosResponse;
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
    const response = await fetch(`${API_URL}/ley-ingresos/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(leyIngresos)
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al actualizar la ley de ingresos',
        error: true
      };
    }

    return {
      data,
      message: 'Ley de ingresos actualizada correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al actualizar la ley de ingresos',
      error: true
    };
  }
}

export async function deleteLeyIngresos(
  id: string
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
    const response = await fetch(`${API_URL}/ley-ingresos/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al eliminar la ley de ingresos',
        error: true
      };
    }

    return {
      message: 'Ley de ingresos eliminada correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al eliminar la ley de ingresos',
      error: true
    };
  }
}
