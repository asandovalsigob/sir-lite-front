"use server";

import { IGetValorUmaResponse, ICreateValorUma, IUpdateValorUma } from "@/interfaces/valoresUmaInterfaces";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "valores-uma";

export async function getValoresUma(): Promise<{
  data?: IGetValorUmaResponse[];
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
        message: data.message || 'Error al obtener los valores UMA',
        error: true
      };
    }

    return {
      data: Array.isArray(data) ? data : data.data || [],
      message: 'Valores UMA obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getValorUmaById(id: string): Promise<{
  data?: IGetValorUmaResponse;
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
        message: data.message || 'Error al obtener el valor UMA',
        error: true
      };
    }

    return {
      data,
      message: 'Valor UMA obtenido correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function createValorUma(
  valor: ICreateValorUma
): Promise<{
  data?: IGetValorUmaResponse;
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
      body: JSON.stringify(valor)
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear el valor UMA',
        error: true
      };
    }

    return {
      data,
      message: 'Valor UMA creado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al crear el valor UMA',
      error: true
    };
  }
}

export async function updateValorUma(
  id: string,
  valor: IUpdateValorUma
): Promise<{
  data?: IGetValorUmaResponse;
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
      body: JSON.stringify(valor)
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al actualizar el valor UMA',
        error: true
      };
    }

    return {
      data,
      message: 'Valor UMA actualizado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al actualizar el valor UMA',
      error: true
    };
  }
}

export async function activateValorUma(
  id: string,
  userId: string
): Promise<{
  data?: IGetValorUmaResponse;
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
      body: JSON.stringify({
        esVigente: true,
        idUsuarioUltimaActualizacion: userId
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al activar el valor UMA',
        error: true
      };
    }

    return {
      data,
      message: 'Valor UMA activado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al activar el valor UMA',
      error: true
    };
  }
}

export async function deactivateValorUma(
  id: string,
  userId: string
): Promise<{
  data?: IGetValorUmaResponse;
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
      body: JSON.stringify({
        esVigente: false,
        idUsuarioUltimaActualizacion: userId
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al desactivar el valor UMA',
        error: true
      };
    }

    return {
      data,
      message: 'Valor UMA desactivado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al desactivar el valor UMA',
      error: true
    };
  }
}
