"use server";

import { currentToken } from "@/lib/auth";
import { ApiResponse } from "@/interfaces/generalInterface";
import { DashboardStatsData } from "@/interfaces/dashboardInterfaces";

const API_URL = process.env.API_URL;

/**
 * Obtiene las estadísticas del dashboard desde el endpoint optimizado
 * @returns Datos del dashboard o error
 */
export async function getDashboardStats(): Promise<{
  data?: DashboardStatsData;
  message: string;
  error?: boolean;
}> {
  // 1. Validar configuración
  if (!API_URL) {
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  // 2. Obtener token (NO como parámetro)
  const token = await currentToken();

  if (!token) {
    return {
      message: 'No se pudo obtener el token de autenticación',
      error: true
    };
  }

  try {
    // 3. Hacer request
    const response = await fetch(`${API_URL}/infracciones/dashboard/stats`, {
      method: "GET",
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    // 4. Validar errores HTTP
    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    // 5. Parsear como ApiResponse<T>
    const apiResponse: ApiResponse<DashboardStatsData> = await response.json();

    // 6. Validar status de la API
    if (apiResponse.status === 'error') {
      return {
        message: apiResponse.message ?? 'Error al obtener estadísticas del dashboard',
        error: true
      };
    }

    // 7. Retornar datos exitosamente
    return {
      data: apiResponse.data,
      message: apiResponse.message ?? 'Estadísticas del dashboard obtenidas exitosamente',
      error: false
    };
  } catch (error) {
    return {
      message: 'Error al conectar con el servidor',
      error: true
    };
  }
}
