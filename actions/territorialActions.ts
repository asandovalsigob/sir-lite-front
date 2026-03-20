'use server';

import { currentToken } from '@/lib/auth';

const API_URL = process.env.API_URL;

export async function getSucursales(): Promise<{
  data?: string[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/territorial/sucursales`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Error al obtener las sucursales', error: true };
    }

    return {
      data: Array.isArray(result.data) ? result.data : [],
      message: result.message || 'Sucursales obtenidas correctamente',
    };
  } catch (error) {
    console.log('Error al obtener sucursales:', error);
    return { message: 'Error al procesar la petición', error: true };
  }
}

export async function getDepartamentos(): Promise<{
  data?: string[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/territorial/departamentos`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Error al obtener los departamentos', error: true };
    }

    return {
      data: Array.isArray(result.data) ? result.data : [],
      message: result.message || 'Departamentos obtenidos correctamente',
    };
  } catch (error) {
    console.log('Error al obtener departamentos:', error);
    return { message: 'Error al procesar la petición', error: true };
  }
}

export async function getAreas(): Promise<{
  data?: string[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/territorial/areas`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Error al obtener las áreas', error: true };
    }

    return {
      data: Array.isArray(result.data) ? result.data : [],
      message: result.message || 'Áreas obtenidas correctamente',
    };
  } catch (error) {
    console.log('Error al obtener áreas:', error);
    return { message: 'Error al procesar la petición', error: true };
  }
}

export async function createSucursal(sucursal: string): Promise<{
  data?: string;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/territorial/sucursales`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ nombre: sucursal }),
    });

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Error al crear la sucursal', error: true };
    }

    return {
      data: result.data,
      message: result.message || 'Sucursal creada correctamente',
    };
  } catch (error) {
    console.log('Error al crear sucursal:', error);
    return { message: 'Error al crear la sucursal', error: true };
  }
}

export async function createDepartamento(departamento: string): Promise<{
  data?: string;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/territorial/departamentos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ nombre: departamento }),
    });

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Error al crear el departamento', error: true };
    }

    return {
      data: result.data,
      message: result.message || 'Departamento creado correctamente',
    };
  } catch (error) {
    console.log('Error al crear departamento:', error);
    return { message: 'Error al crear el departamento', error: true };
  }
}

export async function createArea(area: string): Promise<{
  data?: string;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/territorial/areas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ nombre: area }),
    });

    const result = await response.json();

    if (!response.ok) {
      return { message: result.message || 'Error al crear el área', error: true };
    }

    return {
      data: result.data,
      message: result.message || 'Área creada correctamente',
    };
  } catch (error) {
    console.log('Error al crear área:', error);
    return { message: 'Error al crear el área', error: true };
  }
}