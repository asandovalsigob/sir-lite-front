"use server";

import { currentToken } from "@/lib/auth";
import { IEvidencia } from "@/interfaces/vehicular/evidenciasInterface";

const API_URL = process.env.API_URL;

/**
 * Sube una evidencia individual a una infracción
 * La evidencia se envía como FormData con los metadatos
 * POST: /evidencias-infraccion/upload/{idInfraccion}
 * 
 * @param idInfraccion - ID de la infracción donde se asociará la evidencia
 * @param file - Archivo a subir
 * @param categoriaEvidencia - "PÚBLICA" o "PRIVADA"
 * @param ordenVisualizacion - Número de orden
 * @param descripcion - Descripción de la evidencia
 * @returns Respuesta del servidor con datos de la evidencia subida
 */
export async function uploadEvidenciaToInfraccion(
  idInfraccion: string,
  file: File,
  idCategoriaEvidencia: number,
  ordenVisualizacion: number,
  descripcion: string
): Promise<{ success: boolean; data?: IEvidencia; message: string; error?: boolean }> {
  if (!API_URL) {
    console.error("❌ API_URL no configurada");
    return { success: false, message: "Error de configuración del servidor", error: true };
  }

  const token = await currentToken();
  if (!token) {
    console.error("❌ No hay token de autenticación");
    return { success: false, message: "No autorizado", error: true };
  }

  try {
    // Crear FormData
    const formData = new FormData();
    formData.append("file", file);
    formData.append("idCategoriaEvidencia", idCategoriaEvidencia.toString());
    formData.append("ordenVisualizacion", ordenVisualizacion.toString());
    formData.append("descripcion", descripcion);

    // console.log(`📤 Subiendo evidencia a infracción ${idInfraccion}: ${file.name}`);
    // console.log(`   - idCategoriaEvidencia: ${idCategoriaEvidencia}`);
    // console.log(`   - Orden: ${ordenVisualizacion}`);
    // console.log(`   - Descripción: ${descripcion}`);
    // console.log(`   - Tipo MIME: ${file.type}`);
    // console.log(`   - Tamaño: ${(file.size / 1024 / 1024).toFixed(2)} MB`);

    const url = `${API_URL}/evidencias-infraccion/upload/${idInfraccion}`;
    // console.log(`🔗 URL destino: ${url}`);
    // console.log(`🔑 Token: ${token?.substring(0, 20)}...`);

    // Verificar FormData antes de enviar
    console.log(`📋 FormData entries (igual a Postman):`);
    // for (const [key, value] of formData.entries()) {
    //   if (value instanceof File) {
    //     console.log(`   - ${key}: File(nombre="${value.name}", tipo="${value.type}", tamaño=${value.size} bytes)`);
    //   } else {
    //     console.log(`   - ${key}: "${value}"`);
    //   }
    // }

    // Enviar al backend: POST /evidencias-infraccion/upload/{idInfraccion}
    // NO incluir Content-Type header - fetch/navegador lo establecerá automáticamente para FormData
    // Enviar exactamente como se hace en Postman: form-data con Authorization Bearer token
    console.log(`🚀 Enviando request con Authorization: Bearer ${token?.substring(0, 10)}...`);
    
    console.log("🚀 ~ uploadEvidenciaToInfraccion ~ formData:", formData)
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        // NO incluir 'Content-Type': el navegador/fetch lo establece automáticamente como:
        // Content-Type: multipart/form-data; boundary=...
      },
      body: formData,
    });

    console.log(`📡 Response recibido`);
    console.log(`   - Status Code: ${response.status}`);
    console.log(`   - Status Text: ${response.statusText}`);
    console.log(`   - Content-Type: ${response.headers.get('content-type')}`);
    console.log(`   - Headers: `, Object.fromEntries(response.headers.entries()));

    console.log(`📊 Respuesta HTTP - Status: ${response.status} ${response.statusText}`);

    const data = await response.json();
    console.log(`📝 Datos de respuesta:`, data);

    if (!response.ok) {
      console.error(`❌ Error HTTP ${response.status}:`, data);
      console.error(`   Backend respondió con: ${JSON.stringify(data, null, 2)}`);
      return {
        success: false,
        message: data.message || "Error al subir evidencia",
        error: true,
      };
    }

    console.log(`✅ Evidencia subida exitosamente`);
    console.log(`   - ID: ${data.idEvidencia || data.id}`);
    console.log(`   - Respuesta completa:`, data);
    return {
      success: true,
      message: data.message || "Evidencia subida exitosamente",
      data: data,
    };
  } catch (error) {
    console.error("❌ Error al subir evidencia:", error);
    if (error instanceof Error) {
      console.error(`   Mensaje: ${error.message}`);
      console.error(`   Stack: ${error.stack}`);
    }
    return {
      success: false,
      message: error instanceof Error ? error.message : "Error al procesar la carga",
      error: true,
    };
  }
}

/**
 * Obtiene todas las evidencias de una infracción
 * GET: /evidencias-infraccion/infraccion/{id_infraccion}
 * 
 * @param idInfraccion - ID de la infracción
 * @returns Array de evidencias
 */
export async function getEvidenciasInfraccion(
  idInfraccion: string
): Promise<{ success: boolean; data?: IEvidencia[]; message: string; error?: boolean }> {
  if (!API_URL) {
    return { success: false, message: "Error de configuración del servidor", error: true };
  }

  const token = await currentToken();
  if (!token) {
    return { success: false, message: "No autorizado", error: true };
  }

  try {
    console.log(`📋 Obteniendo evidencias de infracción: ${idInfraccion}`);

    // GET /evidencias-infraccion/infraccion/{id_infraccion}
    const response = await fetch(`${API_URL}/evidencias-infraccion/infraccion/${idInfraccion}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || "Error al obtener evidencias",
        error: true,
      };
    }

    console.log(`✅ ${Array.isArray(data) ? data.length : 0} evidencia(s) obtenida(s)`);
    return {
      success: true,
      message: "Evidencias obtenidas exitosamente",
      data: Array.isArray(data) ? data : data.data || [],
    };
  } catch (error) {
    console.error("❌ Error al obtener evidencias:", error);
    return {
      success: false,
      message: "Error al obtener evidencias",
      error: true,
    };
  }
}

/**
 * Obtiene una URL firmada para visualizar una evidencia
 * La URL tiene expiración (generalmente 1 hora)
 * 
 * @param idEvidencia - ID de la evidencia
 * @returns Objeto con signedUrl y tiempo de expiración
 */
export async function getSignedUrlEvidencia(
  idEvidencia: number
): Promise<{ success: boolean; signedUrl?: string; expiresIn?: number; message: string; error?: boolean }> {
  if (!API_URL) {
    return { success: false, message: "Error de configuración del servidor", error: true };
  }

  const token = await currentToken();
  if (!token) {
    return { success: false, message: "No autorizado", error: true };
  }

  try {
    console.log(`🔗 Obteniendo signed URL para evidencia: ${idEvidencia}`);

    // GET /evidencias-infraccion/{id_evidencia}/signed-url
    const response = await fetch(`${API_URL}/evidencias-infraccion/${idEvidencia}/signed-url`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const responseData = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: responseData.message || "Error al obtener URL firmada",
        error: true,
      };
    }

    console.log(`✅ Signed URL obtenida (expira en ${responseData.expiresIn} segundos)`);
    return {
      success: true,
      message: "URL firmada obtenida exitosamente",
      signedUrl: responseData.signedUrl,
      expiresIn: responseData.expiresIn,
    };
  } catch (error) {
    console.error("❌ Error al obtener signed URL:", error);
    return {
      success: false,
      message: "Error al obtener URL firmada",
      error: true,
    };
  }
}

/**
 * Elimina una evidencia de una infracción
 * DELETE: /evidencias-infraccion/{id_evidencia}
 * 
 * @param idEvidencia - ID de la evidencia a eliminar
 * @returns Datos de la evidencia eliminada
 */
export async function deleteEvidencia(
  idEvidencia: number
): Promise<{ success: boolean; data?: IEvidencia; message: string; error?: boolean }> {
  if (!API_URL) {
    return { success: false, message: "Error de configuración del servidor", error: true };
  }

  const token = await currentToken();
  if (!token) {
    return { success: false, message: "No autorizado", error: true };
  }

  try {
    console.log(`🗑️ Eliminando evidencia: ${idEvidencia}`);

    // DELETE /evidencias-infraccion/{id_evidencia}
    const response = await fetch(`${API_URL}/evidencias-infraccion/${idEvidencia}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || "Error al eliminar evidencia",
        error: true,
      };
    }

    console.log(`✅ Evidencia eliminada: ${idEvidencia}`);
    return {
      success: true,
      message: data.message || "Evidencia eliminada exitosamente",
      data: data,
    };
  } catch (error) {
    console.error("❌ Error al eliminar evidencia:", error);
    return {
      success: false,
      message: "Error al eliminar evidencia",
      error: true,
    };
  }
}
