"use server";

import { currentToken } from "@/lib/auth";

const API_URL = process.env.API_URL;

export async function getModulos(): Promise<string[]> {
  try {
    const token = await currentToken();

    const response = await fetch(`${API_URL}/modulos`, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch modulos");
    }

    const data = await response.json();
    return data.modulos;
  } catch (error) {
    console.error("Error fetching modulos:", error);
    throw error;
  }
}