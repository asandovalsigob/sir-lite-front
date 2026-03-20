"use server";

import fs from "fs";
import path from "path";
import { CodigoPostal } from "@/interfaces/codigosPostalesinterface";

const codigosPostalesMap = new Map<string, CodigoPostal[]>();
let csvLoaded = false;

// Parsear CSV/TXT separado por | o ,
function parseCSV(content: string): CodigoPostal[] {
  const lines = content.split("\n").filter((line) => line.trim());

  if (lines.length < 2) {
    return [];
  }

  // Detectar delimitador (| o ,)
  const headerLine = lines[0];
  const delimiter = headerLine.includes("|") ? "|" : ",";
  const headers = headerLine.split(delimiter).map((h) => h.trim());

  const resultados: CodigoPostal[] = [];

  // Procesar datos (desde la segunda línea)
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const values = line.split(delimiter).map((v) => v.trim());

    if (values.length !== headers.length) {
      continue;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const row: any = {};
    headers.forEach((header, index) => {
      row[header] = values[index];
    });

    resultados.push(row);
  }

  return resultados;
}

// Cargar CSV una sola vez
async function loadCSV() {
  if (csvLoaded) return;

  const filePath = path.join(process.cwd(), "data", "CP.csv");

  try {
    const content = fs.readFileSync(filePath, "utf-8");

    const datos = parseCSV(content);

    // Agrupar por código postal (d_codigo)
    datos.forEach((registro) => {
      const cp = registro.d_codigo;

      if (!cp || cp === "") {
        return;
      }

      if (codigosPostalesMap.has(cp)) {
        codigosPostalesMap.get(cp)!.push(registro);
      } else {
        codigosPostalesMap.set(cp, [registro]);
      }
    });

    csvLoaded = true;
  } catch (error) {
    console.error("Error al cargar CSV:", error);
    throw error;
  }
}

// Buscar por código postal
export async function getCodigoPostal(cp: string): Promise<{
  error: boolean;
  message?: string;
  data?: CodigoPostal[];
}> {
  try {
    await loadCSV();

    if (!cp) {
      return { error: true, message: "Falta el parámetro CP" };
    }

    const cpNormalizado = cp.trim();

    const resultados = codigosPostalesMap.get(cpNormalizado);

    if (!resultados || resultados.length === 0) {
      return {
        error: true,
        message: `Código postal "${cpNormalizado}" no encontrado`,
      };
    }

    return { error: false, data: resultados };
  } catch (error) {
    console.error("Error al buscar el código postal:", error);
    return { error: true, message: "Error al procesar la búsqueda" };
  }
}
