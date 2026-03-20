// =============== INTERFACES PARA SERVER ACTIONS ====================

/**
 * Respuesta genérica de operaciones de server actions
 */
export interface ServerActionResponse<T = Record<string, unknown>> {
    success: boolean;
    data?: T;
    error?: string;
    message: string;
}

/**
 * Respuesta específica para crear concepto de adeudo
 */
export interface CreateInfraccionConceptoResponse extends ServerActionResponse {
    data?: {
        id: number;
        idInfraccion: string;
        idConcepto: string;
        umaAplicada: number;
        observaciones: string;
        fechaAplicacion: string;
        idUsuarioCreacion: string;
        fechaCreacion: string;
    };
}

/**
 * Respuesta para batch de conceptos
 */
export interface CreateInfraccionConceptosBatchResponse extends ServerActionResponse {
    results: Array<{
        idConcepto: string;
        success: boolean;
        data?: Record<string, unknown>;
        error?: string;
        message: string;
    }>;
}
