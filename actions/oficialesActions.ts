"use server";

import { IGetOficialResponse } from "@/interfaces/vehicular/oficialesInterface";
import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;

// GET: Obtener oficiales con paginación
export async function getOficialesPaginado(
  page: number = 1,
  pageSize: number = 10
): Promise<{ data: IGetOficialResponse[]; total: number; page: number; pageSize: number } | null> {
  const token = await currentToken();

  try {
    const response = await fetch(
      `${API_URL}/oficiales?page=${page}&pageSize=${pageSize}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      console.error("Error al obtener oficiales:", response.status);
      return null;
    }

    const data = await response.json();
    return {
      data: data.data || [],
      total: data.total || 0,
      page,
      pageSize,
    };
  } catch (error) {
    console.error("Error al obtener oficiales paginado:", error);
    return null;
  }
}

export async function getOficialesByNombre(
  nombre: string
): Promise<IGetOficialResponse[] | []> {
  const token = await currentToken();

  const response = await fetch(`${API_URL}/oficiales?nombre=${nombre}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Error al obtener los oficiales");
  }

  return response.json();
}

export async function getOficialesByNumeroOficial(
  numeroOficial: string
): Promise<IGetOficialResponse[] | []> {
  const token = await currentToken();

  const response = await fetch(`${API_URL}/oficiales/numero/${numeroOficial}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Error al obtener los oficiales");
  }

  return response.json();
}

export async function getOficialById(
  id: number
): Promise<IGetOficialResponse | null> {
  if (!id) return null;
  
  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/oficiales/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      console.error("Error al obtener oficial por ID:", response.status);
      return null;
    }

    const data = await response.json();
    return data.data || data;
  } catch (error) {
    console.error("Error al obtener oficial por ID:", error);
    return null;
  }
}
