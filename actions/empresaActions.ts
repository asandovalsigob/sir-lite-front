"use server";

import {
  ICreateEmpresaPayload,
  IEmpresa,
  IEmpresaWithSubscripciones,
  IUpdateEmpresaPayload,
} from "@/interfaces/empresaInterfaces";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;

export async function getEmpresas(): Promise<{
  data?: IEmpresaWithSubscripciones[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/empresas`, {
      method: "GET",
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return { message: 'Error del servidor', error: true };
    }

    if (!response.ok) {
      return { message: 'Error al obtener empresas', error: true };
    }

    const data: IEmpresaWithSubscripciones[] = await response.json();

    return {
      data,
      message: 'Empresas obtenidas exitosamente',
      error: false
    };
  } catch (error) {
    return { message: 'Error al conectar con el servidor', error: true };
  }
}

export async function getEmpresasActivas(): Promise<{
  data?: IEmpresa[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/empresas/activas`, {
      method: "GET",
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return { message: 'Error del servidor', error: true };
    }

    if (!response.ok) {
      return { message: 'Error al obtener empresas activas', error: true };
    }

    const data: IEmpresa[] = await response.json();

    return {
      data,
      message: 'Empresas activas obtenidas exitosamente',
      error: false
    };
  } catch (error) {
    return { message: 'Error al conectar con el servidor', error: true };
  }
}

export async function getEmpresaById(id: number): Promise<{
  data?: IEmpresaWithSubscripciones;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/empresas/${id}`, {
      method: "GET",
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return { message: 'Error del servidor', error: true };
    }

    if (!response.ok) {
      return { message: 'Error al obtener la empresa', error: true };
    }

    const data: IEmpresaWithSubscripciones = await response.json();

    return {
      data,
      message: 'Empresa obtenida exitosamente',
      error: false
    };
  } catch (error) {
    return { message: 'Error al conectar con el servidor', error: true };
  }
}

export async function createEmpresa(data: ICreateEmpresaPayload): Promise<{
  data?: IEmpresa;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/empresas`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
      cache: 'no-store'
    });

    if (response.status === 500) {
      return { message: 'Error del servidor', error: true };
    }

    if (!response.ok) {
      try {
        const errorData = await response.json();
        return { message: errorData.message || 'Error al crear la empresa', error: true };
      } catch {
        return { message: 'Error al crear la empresa', error: true };
      }
    }

    const responseData: IEmpresa = await response.json();

    return {
      data: responseData,
      message: 'Empresa creada exitosamente',
      error: false
    };
  } catch (error) {
    return { message: 'Error al conectar con el servidor', error: true };
  }
}

export async function updateEmpresa(
  id: number,
  payload: IUpdateEmpresaPayload
): Promise<{
  data?: IEmpresa;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/empresas/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
      cache: 'no-store'
    });

    if (response.status === 500) {
      return { message: 'Error del servidor', error: true };
    }

    if (!response.ok) {
      try {
        const errorData = await response.json();
        return { message: errorData.message || 'Error al actualizar la empresa', error: true };
      } catch {
        return { message: 'Error al actualizar la empresa', error: true };
      }
    }

    const responseData: IEmpresa = await response.json();

    return {
      data: responseData,
      message: 'Empresa actualizada exitosamente',
      error: false
    };
  } catch (error) {
    return { message: 'Error al conectar con el servidor', error: true };
  }
}

export async function deleteEmpresa(id: number): Promise<{
  data?: IEmpresa;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/empresas/${id}`, {
      method: "DELETE",
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return { message: 'Error del servidor', error: true };
    }

    if (!response.ok) {
      try {
        const errorData = await response.json();
        return { message: errorData.message || 'Error al eliminar la empresa', error: true };
      } catch {
        return { message: 'Error al eliminar la empresa', error: true };
      }
    }

    const responseData: IEmpresa = await response.json();

    return {
      data: responseData,
      message: 'Empresa eliminada exitosamente',
      error: false
    };
  } catch (error) {
    return { message: 'Error al conectar con el servidor', error: true };
  }
}
