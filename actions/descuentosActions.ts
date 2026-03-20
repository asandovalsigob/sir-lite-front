"use server";

import { IGetDescuentoResponse, ICreateDescuento, IUpdateDescuento, TipoDescuento, TipoCalculo } from "@/interfaces/ley-de-ingresos/descuentosInterface";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;

const TIPOS_DESCUENTO: TipoDescuento[] = [
  "pronto_pago",
  "adulto_mayor",
  "discapacidad",
  "estudiante",
  "manual",
];

const TIPOS_CALCULO: TipoCalculo[] = ["porcentaje", "monto_fijo", "uma_fija"];

// Helper function to normalize descuento data - converts string values to numbers
function normalizeDescuentoData(descuento: IGetDescuentoResponse): IGetDescuentoResponse {
  return {
    ...descuento,
    valor: typeof descuento.valor === 'string' ? Number(descuento.valor) : descuento.valor,
    valorMaximo: descuento.valorMaximo !== null && descuento.valorMaximo !== undefined 
      ? (typeof descuento.valorMaximo === 'string' ? Number(descuento.valorMaximo) : descuento.valorMaximo)
      : descuento.valorMaximo,
    valorMinimo: descuento.valorMinimo !== null && descuento.valorMinimo !== undefined
      ? (typeof descuento.valorMinimo === 'string' ? Number(descuento.valorMinimo) : descuento.valorMinimo)
      : descuento.valorMinimo,
    diasAplicacion: descuento.diasAplicacion !== null && descuento.diasAplicacion !== undefined
      ? (typeof descuento.diasAplicacion === 'string' ? Number(descuento.diasAplicacion) : descuento.diasAplicacion)
      : descuento.diasAplicacion,
    prioridadAplicacion: typeof descuento.prioridadAplicacion === 'string' 
      ? Number(descuento.prioridadAplicacion) 
      : descuento.prioridadAplicacion,
    nivelAutorizacionRequerido: descuento.nivelAutorizacionRequerido !== null && descuento.nivelAutorizacionRequerido !== undefined
      ? (typeof descuento.nivelAutorizacionRequerido === 'string' ? Number(descuento.nivelAutorizacionRequerido) : descuento.nivelAutorizacionRequerido)
      : descuento.nivelAutorizacionRequerido,
  };
}

function sortByPrioridadAplicacion(descuentos: IGetDescuentoResponse[]): IGetDescuentoResponse[] {
  return [...descuentos].sort((a, b) => (a.prioridadAplicacion ?? 0) - (b.prioridadAplicacion ?? 0));
}

function assertEnum<T extends string>(value: string, allowed: readonly T[], field: string): asserts value is T {
  if (!allowed.includes(value as T)) {
    throw new Error(`El campo ${field} debe ser uno de: ${allowed.join(', ')}`);
  }
}

function assertPrioridad(prioridad?: number) {
  if (prioridad === undefined || prioridad === null) return;
  if (!Number.isInteger(prioridad) || prioridad < 1) {
    throw new Error("La prioridad de aplicación debe ser un entero mayor o igual a 1");
  }
}

function validateDescuentoPayload(payload: Partial<ICreateDescuento | IUpdateDescuento>) {
  if (payload.tipoDescuento) {
    assertEnum(payload.tipoDescuento, TIPOS_DESCUENTO, "tipoDescuento");
  }
  if (payload.tipoCalculo) {
    assertEnum(payload.tipoCalculo, TIPOS_CALCULO, "tipoCalculo");
  }
  assertPrioridad(payload.prioridadAplicacion as number | undefined);
}

async function ensureAcumulacionRule(
  payload: ICreateDescuento | IUpdateDescuento,
  currentId?: number,
  token?: string | null
) {
  if (payload.acumulableConOtros !== false || !payload.tipoDescuento) return;

  // Consultar descuentos existentes del mismo tipo para evitar múltiples no-acumulables
  const pageSize = 50;
  const existingResponse = await getDescuentos(1, pageSize, payload.tipoDescuento, undefined, undefined, token ?? undefined);
  const existing = existingResponse.data || [];

  const conflict = existing.find(
    (d) => d.acumulableConOtros === false && d.idDescuento !== currentId
  );

  if (conflict) {
    throw new Error(
      "Ya existe un descuento no acumulable para este tipo. Marca 'acumulableConOtros' en verdadero o ajusta el existente."
    );
  }
}

export async function getDescuentos(
  page: number = 1,
  pageSize: number = 10,
  tipoDescuento?: string,
  activo?: boolean,
  codigo?: string,
  authToken?: string
): Promise<{
  data?: IGetDescuentoResponse[];
  total?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log('Error: API_URL no está configurada');
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = authToken ?? await currentToken();

  try {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize)
    });

    if (tipoDescuento) params.append('tipoDescuento', tipoDescuento);
    if (activo !== undefined) params.append('activo', String(activo));
    if (codigo) params.append('codigo', codigo);

    const response = await fetch(`${API_URL}/descuentos?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al obtener los descuentos',
        error: true
      };
    }

    const descuentos = data.data || data;
    const normalizedDataArray = Array.isArray(descuentos)
      ? descuentos.map(normalizeDescuentoData)
      : [normalizeDescuentoData(descuentos)];

    const orderedData = sortByPrioridadAplicacion(normalizedDataArray);

    return {
      data: orderedData,
      total: data.total,
      page: data.page || page,
      pageSize: data.pageSize || pageSize,
      totalPages: data.totalPages,
      message: 'Descuentos obtenidos correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getDescuentoById(id: number): Promise<{
  data?: IGetDescuentoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log('Error: API_URL no está configurada');
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/descuentos/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al obtener el descuento',
        error: true
      };
    }

    return {
      data: normalizeDescuentoData(data),
      message: 'Descuento obtenido correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function createDescuento(
  descuento: ICreateDescuento
): Promise<{
  data?: IGetDescuentoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log('Error: API_URL no está configurada');
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();
  const { currentUser } = await import("@/lib/auth");
  const usuario = await currentUser();
  const idUsuario = Number(usuario?.id_user || usuario?.id_usuario || 0);

  try {
    validateDescuentoPayload(descuento);
    await ensureAcumulacionRule(descuento, undefined, token);
  } catch (validationError) {
    const message = validationError instanceof Error ? validationError.message : 'Validación de descuento falló';
    return { message, error: true };
  }

  try {
    const response = await fetch(`${API_URL}/descuentos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ ...descuento, idUsuarioCreacion: idUsuario })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al crear el descuento',
        error: true
      };
    }

    return {
      data,
      message: 'Descuento creado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al crear el descuento',
      error: true
    };
  }
}

export async function updateDescuento(
  id: number,
  descuento: IUpdateDescuento
): Promise<{
  data?: IGetDescuentoResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log('Error: API_URL no está configurada');
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();
  const { currentUser } = await import("@/lib/auth");
  const usuario = await currentUser();
  const idUsuario = Number(usuario?.id_user || usuario?.id_usuario || 0);

  try {
    validateDescuentoPayload(descuento);
    await ensureAcumulacionRule(descuento, id, token);
  } catch (validationError) {
    const message = validationError instanceof Error ? validationError.message : 'Validación de descuento falló';
    return { message, error: true };
  }

  try {
    const response = await fetch(`${API_URL}/descuentos/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ ...descuento, idUsuarioUltimaActualizacion: idUsuario })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al actualizar el descuento',
        error: true
      };
    }

    return {
      data: data.data || data,
      message: 'Descuento actualizado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al actualizar el descuento',
      error: true
    };
  }
}

export async function deleteDescuento(
  id: number
): Promise<{
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    console.log('Error: API_URL no está configurada');
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/descuentos/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        message: data.message || 'Error al eliminar el descuento',
        error: true
      };
    }

    return {
      message: 'Descuento eliminado correctamente'
    };
  } catch (error) {
    console.log('Error al procesar la petición:', error);
    return {
      message: 'Error al eliminar el descuento',
      error: true
    };
  }
}
