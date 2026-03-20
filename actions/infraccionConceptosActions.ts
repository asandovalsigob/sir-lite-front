"use server";

import { z } from "zod";
import { currentToken, currentUser } from "@/lib/auth";
import { CreateInfraccionConceptoResponse } from "@/interfaces/serverActionsInterfaces";

// =============== SCHEMA DE VALIDACIÓN ====================
// Schema para validar el payload de infracción-conceptos
const infraccionConceptoSchema = z.object({
  idInfraccion: z.string().min(1, "El ID de infracción es requerido"),
  idConcepto: z.string().min(1, "El ID del concepto es requerido"),
  umaAplicada: z.number().positive("La UMA aplicada debe ser mayor a 0"),
  observaciones: z
    .string()
    .min(10, "Las observaciones deben tener al menos 10 caracteres"),
  fechaAplicacion: z.string().datetime("Fecha de aplicación inválida"),
  idUsuarioCreacion: z.string().min(1, "El ID del usuario es requerido"),
});

export type InfraccionConceptoPayload = z.infer<
  typeof infraccionConceptoSchema
>;

// =============== SERVER ACTION ====================
/**
 * Crea un registro de concepto de adeudo asociado a una infracción
 *
 * @param payload - Datos del concepto de adeudo
 * @returns Respuesta de la API con el resultado de la operación
 */
export async function createInfraccionConcepto(
  payload: InfraccionConceptoPayload
): Promise<CreateInfraccionConceptoResponse> {
  try {
    // =============== LOGGING DEL PAYLOAD ORIGINAL ====================
    console.log(
      "📋 Payload recibido (ANTES de validación):",
      JSON.stringify(payload, null, 2)
    );
    console.log(
      "   - umaAplicada:",
      payload.umaAplicada,
      "Type:",
      typeof payload.umaAplicada
    );

    // =============== VALIDACIÓN DEL PAYLOAD ====================
    const validatedPayload = infraccionConceptoSchema.parse(payload);

    console.log(
      "📋 Payload validado para infracción-concepto:",
      JSON.stringify(validatedPayload, null, 2)
    );

    // =============== LLAMADA A LA API ====================
    const apiUrl = process.env.API_URL || "http://localhost:3000/api";
    const endpoint = `${apiUrl}/infraccion-conceptos`;

    console.log(`📤 POST a ${endpoint}`);

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Agregar autenticación si es necesaria
        // "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify(validatedPayload),
    });

    // =============== MANEJO DE RESPUESTAS ====================
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage =
        errorData?.message || errorData?.error || `HTTP ${response.status}`;
      console.log(
        "🚀 ~ getInfraccionConceptosByInfraccionId ~ errorMessage:",
        errorMessage
      );

      console.error(`❌ Error en API (${response.status}):`, errorMessage);

      throw new Error(`Error al crear concepto de adeudo: ${errorMessage}`);
    }

    const result = await response.json();

    console.log(
      `✅ Concepto de adeudo creado exitosamente:`,
      JSON.stringify(result, null, 2)
    );

    return {
      success: true,
      data: result,
      message: "Concepto de adeudo asociado exitosamente",
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Error desconocido";

    console.error("❌ Error en createInfraccionConcepto:", errorMessage);

    return {
      success: false,
      error: errorMessage,
      message: "Error al asociar el concepto de adeudo",
    };
  }
}

// =============== SERVER ACTION - BATCH (SIMPLIFICADO) ====================
/**
 * Envía un array completo de conceptos para una infracción.
 * El backend se encargará de toda la lógica de validación y gestión de duplicados.
 *
 * @param idInfraccion - ID de la infracción
 * @param conceptos - Array de objetos con la configuración de conceptos
 * @param fechaAplicacion - Fecha actual (ISO format)
 * @param idUsuarioCreacion - ID del usuario actual de la sesión
 * @returns Respuesta de la API
 */
export async function createInfraccionConceptosSimplificado(
  idInfraccion: string,
  conceptos: Array<{
    idConcepto: number;
    umaAplicada: number;
    observaciones?: string;
  }>,
  fechaAplicacion: string
): Promise<{
  success: boolean;
  data?: Record<string, unknown>;
  message: string;
  error?: string;
}> {
  try {
    if (!process.env.API_URL) {
      return {
        success: false,
        message: "Error de configuración",
        error: "API_URL no configurada",
      };
    }

    const token = await currentToken();
    const usuario = await currentUser();
    // console.log("🚀 ~ createInfraccionConceptosSimplificado ~ usuario:", usuario)
    const idUsuarioCreacion = Number(usuario?.id_user);
    // console.log("🚀 ~ createInfraccionConceptosSimplificado ~ idUsuarioCreacion:", idUsuarioCreacion)

    if (!token) {
      return {
        success: false,
        message: "No autenticado",
        error: "Token no disponible",
      };
    }

    // Construir array completo de conceptos con todos los campos requeridos
    const conceptosCompletos = conceptos.map((c) => ({
      idInfraccion,
      idConcepto: c.idConcepto,
      umaAplicada: c.umaAplicada,
      observaciones: c.observaciones || "",
      fechaAplicacion,
      idUsuarioCreacion,
    }));

    const response = await fetch(
      `${process.env.API_URL}/infraccion-conceptos`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(conceptosCompletos),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      const errorMessage =
        result?.message || result?.error || `HTTP ${response.status}`;
      console.error(`❌ Error en API (${response.status}):`, errorMessage);
      return {
        success: false,
        message: `Error al guardar conceptos: ${errorMessage}`,
        error: errorMessage,
      };
    }

    return {
      success: true,
      data: result.data || result,
      message: result.message || "Conceptos guardados exitosamente",
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Error desconocido";
    console.error(
      "❌ Error en createInfraccionConceptosSimplificado:",
      errorMessage
    );

    return {
      success: false,
      message: "Error al guardar conceptos",
      error: errorMessage,
    };
  }
}

// =============== SERVER ACTION - OBTENER CONCEPTOS DE UNA INFRACCIÓN ====================
/**
 * Obtiene todos los conceptos asociados a una infracción
 *
 * @param idInfraccion - ID de la infracción
 * @returns Array de conceptos de la infracción
 */
export async function getInfraccionConceptosByInfraccionId(
  idInfraccion: string
): Promise<{
  success: boolean;
  data?: Array<{
    idInfraccion: string;
    idConcepto: string;
    umaAplicada: number;
    observaciones: string;
    fechaAplicacion: string;
    idUsuarioCreacion: string;
  }>;
  message: string;
  error?: string;
}> {
  try {
    if (!process.env.API_URL) {
      return {
        success: false,
        message: "Error de configuración",
        error: "API_URL no configurada",
      };
    }

    const token = await currentToken();
    if (!token) {
      return {
        success: false,
        message: "No autenticado",
        error: "Token no disponible",
      };
    }

    const response = await fetch(
      `${process.env.API_URL}/infraccion-conceptos?idInfraccion=${idInfraccion}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    const result = await response.json();

    if (!response.ok) {
      const errorMessage =
        result?.message || result?.error || `HTTP ${response.status}`;
      console.log(`ℹ️ Sin conceptos para infracción ${idInfraccion}`);
      console.log(`ℹ️ Error al obtener conceptos: ${errorMessage}`);
      return {
        success: true,
        data: [],
        message: "Sin conceptos asociados",
      };
    }

    return {
      success: true,
      data: Array.isArray(result.data)
        ? result.data
        : result.data
        ? [result.data]
        : [],
      message: result.message || "Conceptos obtenidos exitosamente",
    };
  } catch {
    return {
      success: true,
      data: [],
      message: "Sin conceptos disponibles",
    };
  }
}
