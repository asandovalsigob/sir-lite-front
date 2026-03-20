import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Normaliza un texto removiendo acentos y caracteres especiales
 * Convierte caracteres acentuados a sus equivalentes sin acento
 * Ejemplo: "José María" → "Jose Maria"
 * 
 * @param text - Texto a normalizar
 * @returns Texto normalizado sin acentos
 */
export function normalizeText(text: string): string {
  if (!text) return ""
  
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
}

/**
 * Verifica si un texto contiene un término de búsqueda sin considerar acentos
 * Ambos textos se normalizan antes de la comparación
 * Ejemplo: "Búsqueda".includes("busqueda") → true
 *
 * @param text - Texto a buscar en
 * @param searchTerm - Término de búsqueda
 * @returns true si el término se encuentra en el texto (ignorando acentos)
 */
export function includesIgnoreAccents(text: string, searchTerm: string): boolean {
  if (!text || !searchTerm) return !searchTerm

  const normalizedText = normalizeText(text)
  const normalizedSearch = normalizeText(searchTerm)

  return normalizedText.includes(normalizedSearch)
}

// ============================================================================
// CATÁLOGOS REUTILIZABLES
// ============================================================================

/**
 * Catálogo de zonas horarias de México
 */
export const catalogoTimezones = [
  { value: 'America/Mexico_City', label: 'Tiempo del Centro (Ciudad de México)' },
  { value: 'America/Tijuana', label: 'Tiempo del Pacífico (Tijuana, Baja California)' },
  { value: 'America/Hermosillo', label: 'Tiempo de la Montaña (Hermosillo, Sonora)' },
  { value: 'America/Cancun', label: 'Tiempo del Este (Cancún, Quintana Roo)' },
] as const;

/**
 * Catálogo de monedas soportadas
 */
export const catalogoCurrencies = [
  { value: 'USD', label: 'USD - Dólar Estadounidense' },
  { value: 'MXN', label: 'MXN - Peso Mexicano' },
] as const;

/**
 * Catálogo de idiomas soportados
 */
export const catalogoLanguages = [
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'Inglés' },
] as const;

/**
 * Catálogo de meses del año con número de días
 */
export const catalogoMeses = [
  { value: '01', label: 'Enero', dias: 31 },
  { value: '02', label: 'Febrero', dias: 29 }, // Consideramos año bisiesto para máximo días
  { value: '03', label: 'Marzo', dias: 31 },
  { value: '04', label: 'Abril', dias: 30 },
  { value: '05', label: 'Mayo', dias: 31 },
  { value: '06', label: 'Junio', dias: 30 },
  { value: '07', label: 'Julio', dias: 31 },
  { value: '08', label: 'Agosto', dias: 31 },
  { value: '09', label: 'Septiembre', dias: 30 },
  { value: '10', label: 'Octubre', dias: 31 },
  { value: '11', label: 'Noviembre', dias: 30 },
  { value: '12', label: 'Diciembre', dias: 31 },
] as const;

/**
 * Genera un array de días para un mes específico
 * @param maxDias - Número máximo de días del mes
 * @returns Array de objetos con value y label de cada día
 */
export function generarDias(maxDias: number) {
  return Array.from({ length: maxDias }, (_, i) => {
    const dia = String(i + 1).padStart(2, '0');
    return { value: dia, label: dia };
  });
}
