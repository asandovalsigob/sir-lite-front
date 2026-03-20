"use server";

import { currentToken } from "@/lib/auth";
import { IGetPagoResponse, ICreatePago, IUpdatePago } from "@/interfaces/pagosInterfaces";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "pagos";

// READ - Listar con paginación
export async function getPagos(page: number = 1, pageSize: number = 20): Promise<{
  data?: IGetPagoResponse[];
  total?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: 'Error de configuración del servidor', error: true };
  
  const token = await currentToken();
  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}?page=${page}&pageSize=${pageSize}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      cache: 'no-store'
    });
    
    const data = await response.json();
    if (!response.ok) return { message: data.message || 'Error al obtener pagos', error: true };
    
    return { 
      data: data.data || [],
      total: data.total || 0,
      page: data.page || page,
      pageSize: data.pageSize || pageSize,
      totalPages: data.totalPages || 0,
      message: 'Pagos obtenidos exitosamente' 
    };
  } catch (error) {
    console.error("❌ Error al obtener pagos:", error);
    return { message: 'Error al obtener datos de pagos', error: true };
  }
}

// READ - Obtener por ID
export async function getPagoById(id: string): Promise<{
  data?: IGetPagoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: 'Error de configuración del servidor', error: true };
  
  const token = await currentToken();
  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store'
    });
    
    const data = await response.json();
    if (!response.ok) return { message: data.message || 'Error al obtener pago', error: true };
    
    return { data: data.data || data, message: 'Pago obtenido exitosamente' };
  } catch (error) {
    console.error("❌ Error al obtener pago:", error);
    return { message: 'Error al obtener registro de pago', error: true };
  }
}

// CREATE
export async function createPago(payload: ICreatePago): Promise<{
  data?: IGetPagoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: 'Error de configuración del servidor', error: true };
  
  const token = await currentToken();
  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    const data = await response.json();
    if (!response.ok) return { message: data.message || 'Error al crear pago', error: true };
    
    return { data: data.data || data, message: data.message || 'Pago creado exitosamente' };
  } catch (error) {
    console.error("❌ Error al crear pago:", error);
    return { message: 'Error al crear registro de pago', error: true };
  }
}

// UPDATE
export async function updatePago(id: string, payload: IUpdatePago): Promise<{
  data?: IGetPagoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: 'Error de configuración del servidor', error: true };
  
  const token = await currentToken();
  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    const data = await response.json();
    if (!response.ok) return { message: data.message || 'Error al actualizar pago', error: true };
    
    return { data: data.data || data, message: data.message || 'Pago actualizado exitosamente' };
  } catch (error) {
    console.error("❌ Error al actualizar pago:", error);
    return { message: 'Error al actualizar registro de pago', error: true };
  }
}

// DELETE - Soft delete (desactivación)
export async function deletePago(id: string): Promise<{
  data?: IGetPagoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: 'Error de configuración del servidor', error: true };
  
  const token = await currentToken();
  try {
    const response = await fetch(`${API_URL}/${BASE_ROUTE}/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
    });
    
    const data = await response.json();
    if (!response.ok) return { message: data.message || 'Error al eliminar pago', error: true };
    
    return { data: data.data || data, message: data.message || 'Pago eliminado exitosamente' };
  } catch (error) {
    console.error("❌ Error al eliminar pago:", error);
    return { message: 'Error al eliminar registro de pago', error: true };
  }
}
