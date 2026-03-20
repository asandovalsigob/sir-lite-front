"use server";

import { currentToken, currentUser } from "@/lib/auth";

const API_URL = process.env.API_URL;

// POST: /direcciones-infracciones
export interface CreateDireccionInfraccionPayload {
  calle: string;
  numeroExterior?: string;
  colonia: string;
  municipio: string;
  estado: string;
  codigoPostal: string;
  entreCalle1?: string;
  entreCalle2?: string;
  referencias?: string;
  latitud?: string;
  longitud?: string;
  idUsuarioCreacion: string;
}

// Interfaz para actualizar dirección (partial)
export type UpdateDireccionInfraccionPayload = Partial<Omit<CreateDireccionInfraccionPayload, 'idUsuarioCreacion'>> & {
  idUsuarioUltimaActualizacion?: string;
};

export interface CreateDireccionInfraccionResponse {
  success: boolean;
  message: string;
  data: {
    idDireccionInfraccion: string;
    calle: string;
    numeroExterior: string | null;
    colonia: string;
    municipio: string;
    estado: string;
    codigoPostal: string;
    entreCalle1: string | null;
    entreCalle2: string | null;
    referencias: string | null;
    latitud: string | null;
    longitud: string | null;
    fechaRegistro: string;
    fechaUltimaActualizacion: string;
    idUsuarioCreacion: string;
    idUsuarioUltimaActualizacion: string | null;
  };
}

export async function createDireccionInfraccion(
  payload: CreateDireccionInfraccionPayload
): Promise<CreateDireccionInfraccionResponse> {
  const token = await currentToken();
  const user = await currentUser();

  // Usar el ID del usuario actual, si no está disponible, usar el del payload
  const idUsuarioCreacion = user?.id_user || payload.idUsuarioCreacion;

  // Construir payload limpio (sin coordenadas)
  const cleanPayload = {
    calle: payload.calle,
    numeroExterior: payload.numeroExterior,
    colonia: payload.colonia,
    municipio: payload.municipio,
    estado: payload.estado,
    codigoPostal: payload.codigoPostal,
    entreCalle1: payload.entreCalle1,
    entreCalle2: payload.entreCalle2,
    referencias: payload.referencias,
    idUsuarioCreacion,
  };

  console.log("📤 Enviando a API (sin coordenadas):", cleanPayload);

  const response = await fetch(`${API_URL}/direcciones-infracciones`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(cleanPayload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || "Error al crear la dirección de infracción"
    );
  }

  return response.json();
}

// GET: /direcciones-infracciones/:id
export interface GetDireccionInfraccionResponse {
  success: boolean;
  message: string;
  data: {
    idDireccionInfraccion: string;
    calle: string;
    numeroExterior: string | null;
    colonia: string;
    municipio: string;
    estado: string;
    codigoPostal: string;
    entreCalle1: string | null;
    entreCalle2: string | null;
    referencias: string | null;
    latitud: string | null;
    longitud: string | null;
    fechaRegistro: string;
    fechaUltimaActualizacion: string;
    idUsuarioCreacion: string;
    idUsuarioUltimaActualizacion: string | null;
  };
}

export async function getDireccionInfraccionById(
  id: string
): Promise<GetDireccionInfraccionResponse> {
  if (!API_URL) {
    throw new Error("Error de configuración");
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/direcciones-infracciones/${id}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || "Error al obtener la dirección de infracción"
      );
    }

    return response.json();
  } catch (error) {
    console.error("❌ Error al obtener dirección:", error);
    throw error;
  }
}

// PATCH: /direcciones-infracciones/{id}
export async function updateDireccionInfraccion(
  id: string,
  payload: UpdateDireccionInfraccionPayload
): Promise<CreateDireccionInfraccionResponse> {
  if (!API_URL) {
    throw new Error("Error de configuración");
  }

  const token = await currentToken();
  const user = await currentUser();

  // Agregar el ID del usuario que actualiza
  const idUsuarioUltimaActualizacion = user?.id_user || payload.idUsuarioUltimaActualizacion;

  const cleanPayload = {
    ...payload,
    idUsuarioUltimaActualizacion,
  };

  console.log(`📝 Actualizando dirección ${id}:`, cleanPayload);

  try {
    const response = await fetch(`${API_URL}/direcciones-infracciones/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(cleanPayload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || "Error al actualizar la dirección de infracción"
      );
    }

    const result = await response.json();
    console.log(`✅ Dirección actualizada correctamente`);
    return result;
  } catch (error) {
    console.error("❌ Error al actualizar dirección:", error);
    throw error;
  }
}
