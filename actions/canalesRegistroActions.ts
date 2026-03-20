"use server";

import { IGetCanalRegistroResponse, ICreateCanalRegistro, IUpdateCanalRegistro } from "@/interfaces/canalesRegistroInterface";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;

export async function getCanalesRegistro(): Promise<{
  data?: IGetCanalRegistroResponse[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log('Error: API_URL no está configurada');
    return { message: 'Error de configuración del servidor', error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/canales-registro`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    const data = await response.json();

    if (!response.ok) {
      return { message: data.message || 'Error al obtener los canales', error: true };
    }

    return { data, message: 'Canales obtenidos correctamente' };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return { message: 'Error al procesar la petición', error: true };
  }
}

export async function getCanalById(id: string): Promise<{
  data?: IGetCanalRegistroResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: 'Error de configuración del servidor', error: true };
  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/canales-registro/${id}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      cache: 'no-store'
    });

    const data = await response.json();
    if (!response.ok) return { message: data.message || 'Error al obtener el canal', error: true };
    return { data, message: 'Canal obtenido correctamente' };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return { message: 'Error al procesar la petición', error: true };
  }
}

export async function createCanalRegistro(canal: ICreateCanalRegistro): Promise<{
  data?: IGetCanalRegistroResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: 'Error de configuración del servidor', error: true };
  const token = await currentToken();

  try {
    // El API espera campos en snake_case (ej. tipo_canal), mapeamos desde el objeto camelCase
    const payload: Record<string, unknown> = {
      codigo: canal.codigo,
      nombre: canal.nombre,
      descripcion: canal.descripcion,
      tipo_canal: canal.tipoCanal,
      requiere_sincronizacion: canal.requiereSincronizacion,
      activo: canal.activo,
    };

    const response = await fetch(`${API_URL}/canales-registro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok) return { message: data.message || 'Error al crear el canal', error: true };
    return { data, message: 'Canal creado correctamente' };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return { message: 'Error al crear el canal', error: true };
  }
}

export async function updateCanalRegistro(id: number, canal: IUpdateCanalRegistro): Promise<{
  data?: IGetCanalRegistroResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: 'Error de configuración del servidor', error: true };
  const token = await currentToken();

  try {
    // Mapear campos a snake_case para el API
  const payload: Record<string, unknown> = {};
  if (canal.codigo !== undefined) payload.codigo = canal.codigo;
  if (canal.nombre !== undefined) payload.nombre = canal.nombre;
  if (canal.descripcion !== undefined) payload.descripcion = canal.descripcion;
  if (canal.tipoCanal !== undefined) payload.tipo_canal = canal.tipoCanal;
  if (canal.requiereSincronizacion !== undefined) payload.requiere_sincronizacion = canal.requiereSincronizacion;
  if (canal.activo !== undefined) payload.activo = canal.activo;
  if (canal.id_usuario_ultima_actualizacion !== undefined) payload.id_usuario_ultima_actualizacion = canal.id_usuario_ultima_actualizacion;

    const response = await fetch(`${API_URL}/canales-registro/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok) return { message: data.message || 'Error al actualizar el canal', error: true };
    return { data, message: 'Canal actualizado correctamente' };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return { message: 'Error al actualizar el canal', error: true };
  }
}

export async function deleteCanalRegistro(id: number): Promise<{ message: string; error?: boolean }>{
  if (!API_URL) return { message: 'Error de configuración del servidor', error: true };
  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/canales-registro/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
    });

    const data = await response.json();
    if (!response.ok) return { message: data.message || 'Error al eliminar el canal', error: true };
    return { message: data.message || 'Canal eliminado correctamente' };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return { message: 'Error al eliminar el canal', error: true };
  }
}
