"use server";

import { IGetInfractoresNoRegistradosByNombreResponse, IGetInfractoresNoRegistradosByIdentificacionResponse } from "@/interfaces/vehicular/InfracoresNoRegistrados";
import { currentToken, currentUser } from "@/lib/auth";

const API_URL = process.env.API_URL;

// /infractores-no-registrados/buscar-por-nombre

export async function getInfractoresNoRegistradosByNombre(
  nombre: string
): Promise<IGetInfractoresNoRegistradosByNombreResponse> {
  const token = await currentToken();

  const response = await fetch(
    `${API_URL}/infractores-no-registrados/buscar-por-nombre?nombre=${nombre}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Error al obtener los infractores no registrados");
  }

  return response.json();
}

// /infractores-no-registrados/buscar-por-identificacion

export async function getInfractoresNoRegistradosByIdentificacion(
  tipoIdentificacion: string,
  numeroIdentificacion: string
): Promise<IGetInfractoresNoRegistradosByIdentificacionResponse> {
  const token = await currentToken();

  const response = await fetch(
    `${API_URL}/infractores-no-registrados/buscar-por-identificacion?tipo=${tipoIdentificacion}&numero=${numeroIdentificacion}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Error al obtener los infractores no registrados por identificación");
  }

  return response.json();
}

// POST: /infractores-no-registrados
export interface CreateInfractorNoRegistradoPayload {
  tipoIdentificacion: "licencia" | "ine" | "pasaporte";
  numeroIdentificacion: string;
  nombreCompleto: string;
  fechaNacimiento?: string;
  genero?: string;
  telefono?: string;
  correo?: string;
  observaciones?: string;
  idClasificacionLicencia?: number;
  fechaExpiracionLicencia?: string;
  idUsuarioCreacion: string;
}

export interface CreateInfractorNoRegistradoResponse {
  success: boolean;
  message: string;
  data: {
    idInfractorNoRegistrado: string;
    nombreCompleto: string;
    telefono: string | null;
    correo: string | null;
    tipoIdentificacion: "licencia" | "ine" | "pasaporte";
    numeroIdentificacion: string;
    fechaNacimiento?: string;
    genero?: string;
    observaciones?: string;
    idClasificacionLicencia?: number;
    fechaExpiracionLicencia?: string;
    fechaRegistro: string;
    fechaUltimaActualizacion: string;
    idUsuarioCreacion: string;
    idUsuarioUltimaActualizacion: string | null;
  };
}

export async function createInfractorNoRegistrado(
  payload: CreateInfractorNoRegistradoPayload
): Promise<CreateInfractorNoRegistradoResponse> {
  const token = await currentToken();
  const user = await currentUser();

  // Usar el ID del usuario actual, si no está disponible, usar el del payload
  const idUsuarioCreacion = user?.id_user || payload.idUsuarioCreacion;

  const response = await fetch(
    `${API_URL}/infractores-no-registrados`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...payload,
        idUsuarioCreacion,
      }),
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "Error al crear el infractor no registrado");
  }

  return response.json();
}
