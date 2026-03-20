"use server";

import { IGetConceptosInfraccionResponse } from "@/interfaces/vehicular/infraccionInterfaces";
import { Infraccion, InfraccionPublica } from "@/interfaces/infraccionInterfaces";
import { currentToken, currentUser } from "@/lib/auth";

const API_URL = process.env.API_URL;

export async function getInfraccionByFolio(folio: string): Promise<{
  data?: Infraccion;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) return { message: 'Error de configuración', error: true };

  const token = await currentToken();
  
  try {
    const response = await fetch(`${API_URL}/infracciones?folio=${encodeURIComponent(folio)}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store'
    });

    const result = await response.json();
    
    if (!response.ok) {
      return { message: result.message || 'Error al obtener infracción', error: true };
    }

    // El API retorna un array, siempre tomar el primer elemento
    if (result.data && Array.isArray(result.data) && result.data.length > 0) {
      return {
        data: result.data[0],
        message: 'Infracción encontrada'
      };
    }

    return { message: 'Infracción no encontrada', error: true };
  } catch (error) {
    console.error("❌ Error al obtener infracción por folio:", error);
    return { message: 'Error al procesar la solicitud', error: true };
  }
}

export async function getConceptosInfraccion(): Promise<IGetConceptosInfraccionResponse> {
  const token = await currentToken();

  const response = await fetch(`${API_URL}/tipos-infraccion/activos`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Error al obtener los oficiales");
  }

  return response.json();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function postInfraccion(data: any): Promise<any> {
  const token = await currentToken();
  const usuario = await currentUser();
  const idUsuarioCreacion = Number(usuario?.id_user);

  // Validar que idUsuarioCreacion sea válido
  if (!Number.isFinite(idUsuarioCreacion) || idUsuarioCreacion <= 0) {
    console.error("❌ Error: idUsuarioCreacion inválido en postInfraccion. Recibido:", usuario?.id_user);
    throw new Error("Error de sesión: ID de usuario no válido");
  }

  const payload = {
    ...data,
    idUsuarioCreacion,
    idEstado: 1,
    idCanalRegistro: 2,
  };

  console.log("📋 ~ postInfraccion ~ payload:", JSON.stringify(payload, null, 2));

  const response = await fetch(`${API_URL}/infracciones`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json();
    console.error("❌ Error response:", errorData);
    throw new Error(errorData.message || "Error al guardar la infracción");
  }

  return response.json();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function patchInfraccion(id: number, data: any): Promise<any> {
  const token = await currentToken();
  const usuario = await currentUser();
  const idUsuarioCreacion = Number(usuario?.id_user);

  // Validar que idUsuarioCreacion sea válido
  if (!Number.isFinite(idUsuarioCreacion) || idUsuarioCreacion <= 0) {
    console.error("❌ Error: idUsuarioCreacion inválido en patchInfraccion. Recibido:", usuario?.id_user);
    throw new Error("Error de sesión: ID de usuario no válido");
  }

  const payload = {
    ...data,
    idUsuarioCreacion,
    idEstado: 1,
    idCanalRegistro: 2,
  };
  console.log("📋 ~ patchInfraccion ~ payload:", JSON.stringify(payload, null, 2));

  const response = await fetch(`${API_URL}/infracciones/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json();
    console.error("❌ Error response:", errorData);
    throw new Error(errorData.message || "Error al actualizar la infracción");
  }

  return response.json();
}

export interface InfraccionesResponse {
  infracciones: Infraccion[];
  pagination: {
    total: number;
    totalPages: number;
    currentPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export async function getInfracciones(
  page: number = 1,
  pageSize: number = 5,
  folio?: string,
  folioBoleta?: string
): Promise<InfraccionesResponse> {
  const token = await currentToken();

  const url = new URL(`${API_URL}/infracciones`);
  url.searchParams.append("page", String(page));
  url.searchParams.append("pageSize", String(pageSize));
  
  if (folio) url.searchParams.append("folio", folio);
  if (folioBoleta) url.searchParams.append("folioBoleta", folioBoleta);

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Error al obtener las infracciones");
  }

  // Normalizar la respuesta para devolver un arreglo de infracciones en el formato usado por la UI
  const json = await response.json();
  const items = Array.isArray(json?.data)
    ? json.data
    : json?.data?.infracciones || [];
  const totalItems = json?.total || items.length;
  const totalPagesCount = json?.totalPages || Math.ceil(totalItems / pageSize);
  const currentPageNum = json?.page || page;

  const paginationData = {
    total: totalItems,
    totalPages: totalPagesCount,
    currentPage: currentPageNum,
    hasNextPage: currentPageNum < totalPagesCount,
    hasPreviousPage: currentPageNum > 1,
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapped = items.map((it: any) => {
    return {
      idInfraccion: it.idInfraccion,
      folio: it.folio,
      folioBoleta: it.folioBoleta,
      pruebaAlcoholemia: it.pruebaAlcoholemia,
      resultadoPruebaAlcoholemia: it.resultadoPruebaAlcoholemia,
      idContribuyente: it.idContribuyente,
      idInfractorNoRegistrado: it.idInfractorNoRegistrado,
      idTipoInfraccion: it.idTipoInfraccion,
      idVehiculoOficial: it.idVehiculoOficial,
      idVehiculoInfraccion: it.idVehiculoInfraccion,
      fechaHora: it.fechaHora ? new Date(it.fechaHora) : undefined,
      idDireccionInfraccion: it.idDireccionInfraccion,
      idOficial: it.idOficial,
      idPatrulla: it.idPatrulla,
      idCanalRegistro: it.idCanalRegistro,
      idEstado: it.idEstado,
      observacionesGenerales: it.observacionesGenerales,
      // Normalizar relaciones para display
      tipoInfraccion: it.tipos_infraccion
        ? {
            idTipoInfraccion: it.tipos_infraccion.idTipoInfraccion,
            codigo: it.tipos_infraccion.codigo,
            nombre: it.tipos_infraccion.nombre,
            descripcion: it.tipos_infraccion.descripcion || "",
            requiereVehiculo: false,
            umas: 0,
            activo: true,
            fechaCreacion: new Date(),
            idUsuarioCreacion: "",
          }
        : undefined,
      contribuyentes: it.contribuyentes || undefined,
      infractores_no_registrados: it.infractores_no_registrados || undefined,
      estadoAdeudo: it.estados_adeudo
        ? {
            idEstado: it.estados_adeudo.idEstado,
            nombre: it.estados_adeudo.nombre,
            descripcion: it.estados_adeudo.descripcion || undefined,
          }
        : undefined,
      // El API puede devolver el monto como string o número
      montoInfraccion:
        typeof it.montoInfraccion === "string"
          ? parseFloat(it.montoInfraccion)
          : it.montoInfraccion,
    };
  });

  return {
    infracciones: mapped,
    pagination: paginationData,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getInfraccionById(id: number): Promise<any> {
  const token = await currentToken();

  const response = await fetch(`${API_URL}/infracciones/${id}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "Error al obtener la infracción");
  }

  const json = await response.json();

  // Retornar la infracción completa del backend
  return json.data || json;
}

export async function deleteInfraccion(id: number) {
  const token = await currentToken();

  const response = await fetch(`${API_URL}/infracciones/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "Error al eliminar la infracción");
  }
  
  const result = await response.json();
  
  return result;
}

// BÚSQUEDA PÚBLICA DE INFRACCIONES (para retiros)
export async function searchInfraccionesPublica(
  folio?: string,
  folioBoleta?: string
): Promise<{
  data?: {
    infracciones: InfraccionPublica[];
    total: number;
    limitado: boolean;
    criteriosBusqueda: Record<string, string>;
  };
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return { message: "Error de configuración", error: true };
  }

  try {
    const url = new URL(`${API_URL}/infracciones/consulta-publica`);
    
    if (folio) url.searchParams.append("folio", folio);
    if (folioBoleta) url.searchParams.append("folioBoleta", folioBoleta);

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      return { 
        message: data.message || "Error al buscar infracciones", 
        error: true 
      };
    }
    return { 
      data: data.data,
      message: data.message || "Infracciones encontradas" 
    };
  } catch (error) {
    console.error("❌ Error al procesar búsqueda de infracciones:", error);
    return { 
      message: "Error al procesar la búsqueda", 
      error: true 
    };
  }
}
