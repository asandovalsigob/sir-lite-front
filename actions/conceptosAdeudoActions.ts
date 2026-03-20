"use server";

import { IGetConceptoAdeudoResponse, ICreateConceptoAdeudo, IUpdateConceptoAdeudo } from "@/interfaces/conceptosAdeudoInterfaces";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "conceptos-adeudo";

export async function getConceptosAdeudo(page: number = 1, pageSize: number = 10): Promise<{
  data?: IGetConceptoAdeudoResponse[];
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
        message: data.message || 'Error al obtener los conceptos de adeudo',
        error: true
      };
    }

    return {
      data: Array.isArray(data) ? data : data.data || data,
      total: data.total || (Array.isArray(data) ? data.length : 0),
      page: data.page || page,
      pageSize: data.pageSize || pageSize,
      message: 'Conceptos de adeudo obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getConceptoAdeudoById(id: string): Promise<{
  data?: IGetConceptoAdeudoResponse;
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
        message: data.message || 'Error al obtener el concepto de adeudo',
        error: true
      };
    }

    return {
      data,
      message: 'Concepto de adeudo obtenido correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function createConceptoAdeudo(
  concepto: ICreateConceptoAdeudo
): Promise<{
  data?: IGetConceptoAdeudoResponse;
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
      body: JSON.stringify(concepto)
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear el concepto de adeudo',
        error: true
      };
    }

    return {
      data,
      message: 'Concepto de adeudo creado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al crear el concepto de adeudo',
      error: true
    };
  }
}

export async function updateConceptoAdeudo(
  id: string,
  concepto: IUpdateConceptoAdeudo
): Promise<{
  data?: IGetConceptoAdeudoResponse;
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
      body: JSON.stringify(concepto)
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al actualizar el concepto de adeudo',
        error: true
      };
    }

    return {
      data,
      message: 'Concepto de adeudo actualizado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al actualizar el concepto de adeudo',
      error: true
    };
  }
}

export async function deleteConceptoAdeudo(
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
        message: data.message || 'Error al eliminar el concepto de adeudo',
        error: true
      };
    }

    return {
      message: data.message || 'Concepto de adeudo desactivado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al eliminar el concepto de adeudo',
      error: true
    };
  }
}
