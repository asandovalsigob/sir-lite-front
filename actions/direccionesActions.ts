"use server";

import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;
const BASE_ROUTE = "direcciones-infracciones";

export async function getDireccionById(id: number) {
  const token = await currentToken();
  if (!token) throw new Error("No autenticado");

  const url = `${API_URL}/${BASE_ROUTE}/${id}`;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) throw new Error(`Error ${response.status}`);
  const result = await response.json();
  return result.data;
}

export async function getEstadisticasDirecciones() {
  const token = await currentToken();
  if (!token) throw new Error("No autenticado");

  const url = `${API_URL}/${BASE_ROUTE}/estadisticas`;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!response.ok) throw new Error(`Error ${response.status}`);
  const result = await response.json();
  return result.data;
}