"use server";

import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;

// Interfaz para el contribuyente del backend
export interface Contribuyente {
  idContribuyente: string;
  cuentaMX: string | null;
  tokenLlaveMexico: string | null;
  tipoPersona: "fisica" | "moral";
  nombre: string | null;
  apellidoPaterno: string | null;
  apellidoMaterno: string | null;
  razonSocial: string | null;
  fechaNacimiento: string | null;
  genero: string | null;
  curp: string | null;
  rfc: string;
  activo: boolean;
  fechaRegistro: string;
  fechaActualizacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: string;
  idUsuarioActualizacion: string | null;
  idUsuarioUltimaActualizacion: string | null;
  contactos_contribuyentes: unknown[];
  direcciones_contribuyentes: unknown[];
  _count: {
    adeudos: number;
    infracciones: number;
    vehiculos_oficiales: number;
  };
}

export interface IGetContribuyentesResponse {
  success: boolean;
  message?: string;
  data?: {
    data: Contribuyente[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

/**
 * Obtener todos los contribuyentes con paginación
 * GET /contribuyentes
 */
export async function getContribuyentes(
  page: number = 1,
  pageSize: number = 100
): Promise<{
  data?: Contribuyente[];
  total?: number;
  page?: number;
  pageSize?: number;
  message: string;
  error?: boolean;
}> {
  try {
    const token = await currentToken();

    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize)
    });

    const response = await fetch(
      `${API_URL}/contribuyentes?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      return {
        message: "Error al obtener contribuyentes",
        error: true,
      };
    }

    const result = await response.json();
    return {
      data: result.data || [],
      total: result.total || 0,
      page: result.page || page,
      pageSize: result.pageSize || pageSize,
      message: "Contribuyentes obtenidos correctamente",
    };
  } catch (error) {
    console.error("❌ Error al obtener contribuyentes:", error);
    return {
      message: "Error al obtener contribuyentes",
      error: true,
    };
  }
}

/**
 * Buscar contribuyentes por nombre
 * GET /contribuyentes?buscar={query}
 */
export async function getContribuyentesByNombre(
  nombre: string
): Promise<IGetContribuyentesResponse> {
  try {
    const token = await currentToken();

    const response = await fetch(
      `${API_URL}/contribuyentes?nombre=${encodeURIComponent(nombre)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      return {
        success: false,
        message: "Error al buscar contribuyentes por nombre",
      };
    }

    const data = await response.json();
    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("Error al buscar contribuyentes por nombre:", error);
    return {
      success: false,
      message: "Error al buscar contribuyentes por nombre",
    };
  }
}

/**
 * Buscar contribuyentes por razón social (personas morales)
 * GET /contribuyentes?razonSocial={razonSocial}
 */
export async function getContribuyentesByRazonSocial(
  razonSocial: string
): Promise<IGetContribuyentesResponse> {
  try {
    const token = await currentToken();

    const response = await fetch(
      `${API_URL}/contribuyentes?razonSocial=${encodeURIComponent(razonSocial)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      return {
        success: false,
        message: "Error al buscar contribuyentes por razón social",
      };
    }

    const data = await response.json();
    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("Error al buscar contribuyentes por razón social:", error);
    return {
      success: false,
      message: "Error al buscar contribuyentes por razón social",
    };
  }
}

/**
 * Buscar contribuyentes por RFC
 * GET /contribuyentes?rfc={rfc}
 */
export async function getContribuyentesByRFC(
  rfc: string
): Promise<IGetContribuyentesResponse> {
  try {
    const token = await currentToken();

    const response = await fetch(
      `${API_URL}/contribuyentes?rfc=${encodeURIComponent(rfc)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      return {
        success: false,
        message: "Error al buscar contribuyentes por RFC",
      };
    }

    const data = await response.json();
    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("Error al buscar contribuyentes por RFC:", error);
    return {
      success: false,
      message: "Error al buscar contribuyentes por RFC",
    };
  }
}

/**
 * Buscar contribuyentes por CURP
 * GET /contribuyentes?curp={curp}
 */
export async function getContribuyentesByCURP(
  curp: string
): Promise<IGetContribuyentesResponse> {
  try {
    const token = await currentToken();

    const response = await fetch(
      `${API_URL}/contribuyentes?curp=${encodeURIComponent(curp)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      return {
        success: false,
        message: "Error al buscar contribuyentes por CURP",
      };
    }

    const data = await response.json();
    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("Error al buscar contribuyentes por CURP:", error);
    return {
      success: false,
      message: "Error al buscar contribuyentes por CURP",
    };
  }
}

/**
 * Buscar contribuyentes por CURP o RFC (automático según longitud)
 * - CURP: 18 caracteres
 * - RFC: 12-13 caracteres
 */
export async function getContribuyentesByCURPorRFC(
  query: string
): Promise<IGetContribuyentesResponse> {
  const cleanQuery = query.trim().toUpperCase();
  
  // CURP tiene 18 caracteres
  if (cleanQuery.length === 18) {
    return getContribuyentesByCURP(cleanQuery);
  }
  
  // RFC tiene 12 o 13 caracteres
  if (cleanQuery.length === 12 || cleanQuery.length === 13) {
    return getContribuyentesByRFC(cleanQuery);
  }
  
  // Si no coincide con ninguno, devolver error
  return {
    success: false,
    message: "La longitud no corresponde a CURP (18) ni RFC (12-13)",
  };
}
