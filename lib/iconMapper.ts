import { HelpCircle, LucideIcon } from "lucide-react";

/**
 * Mapeo de alias comunes a nombres de iconos en lucide-react
 * Se usa como fallback si el import dinámico falla
 */
const iconAliases: Record<string, string> = {
  // Administración
  DASHBOARD: "Home",
  HOME: "Home",
  ADMINISTRACION: "Settings",
  SETTINGS: "Settings",
  CONFIG: "Settings",

  // Infracciones
  INFRACCIONES: "Ticket",
  TICKET: "Ticket",

  // Roles y Permisos
  ROLES: "Shield",
  ROLE: "Shield",
  USUARIOS: "Users",
  USERS: "Users",

  // Entidades
  EMPRESAS: "Building",
  ENTIDADES: "Building",
  BUILDING: "Building",

  // Acciones
  ACCIONES: "Bolt",
  ACTIONS: "Bolt",

  // Tiempo
  HORARIOS: "Clock",
  SCHEDULE: "Clock",
  CALENDAR: "Calendar",

  // Diseño
  APARIENCIA: "Palette",
  APPEARANCE: "Palette",
  THEME: "Palette",

  // Infracciones - Detalles
  CAPTURA: "TicketPlus",
  CAPTURE: "TicketPlus",
  NUEVO: "Plus",
  NEW: "Plus",

  TIPOS: "List",
  TYPES: "List",
  CONCEPTOS: "Banknote",
  CONCEPTS: "Banknote",

  CANALES: "Radio",
  CHANNELS: "Radio",

  RETIROS: "Download",
  WITHDRAWALS: "Download",

  OFICIALES: "Shield",
  OFFICERS: "Shield",

  PATRULLAS: "Siren",
  PATROLS: "Siren",

  LEY: "Scale",
  LAWS: "Scale",

  ARTICULOS: "Newspaper",
  ARTICLES: "Newspaper",

  FUNDAMENTOS: "Gavel",
  FUNDAMENTALS: "Gavel",

  VALOR: "DollarSign",
  VALUE: "DollarSign",

  // Comunes
  EDIT: "Edit",
  DELETE: "Trash2",
  VIEW: "Eye",
  HIDE: "EyeOff",
  DOWNLOAD: "Download",
  UPLOAD: "Upload",
  SEARCH: "Search",
  FILTER: "Filter",
  SORT: "ArrowUpDown",
};

/**
 * Intenta importar dinámicamente un icono desde lucide-react
 * Si el nombre viene en la ruta, lo normaliza y lo intenta importar
 * Si falla, retorna el icono por defecto (HelpCircle)
 *
 * @param iconName - Nombre del icono de lucide-react (ej: "Home", "Users", "Settings")
 * @returns El componente del icono o HelpCircle si falla
 */
export async function getIconComponentAsync(
  iconName?: string | null
): Promise<LucideIcon> {
  if (!iconName || iconName.trim() === '') {
    return HelpCircle;
  }

  try {
    // Normalizar el nombre del icono (eliminar espacios, guiones bajos, guiones)
    const normalizedName = iconName
      .trim()
      .replace(/\s+/g, "")
      .replace(/[-_]/g, "");

    if (!normalizedName) {
      return HelpCircle;
    }

    // Capitalizar primera letra para coincidir con convención de lucide-react
    const iconNameFormatted = normalizedName.charAt(0).toUpperCase() + normalizedName.slice(1);

    // Intentar importar dinámicamente desde lucide-react
    const iconModule = await import("lucide-react");

    // Obtener el icono directamente del módulo
    const IconComponent = (iconModule as Record<string, unknown>)[iconNameFormatted];

    if (IconComponent && typeof IconComponent === "function") {
      console.log(`✅ Icono "${iconNameFormatted}" importado exitosamente`);
      return IconComponent as LucideIcon;
    }

    // Si no existe, intentar con el alias
    const aliasedName = iconAliases[iconNameFormatted.toUpperCase()];
    if (aliasedName) {
      const AliasedIcon = (iconModule as Record<string, unknown>)[aliasedName];

      if (AliasedIcon && typeof AliasedIcon === "function") {
        console.log(
          `✅ Icono "${iconNameFormatted}" mapeado a "${aliasedName}"`
        );
        return AliasedIcon as LucideIcon;
      }
    }

    console.warn(
      `⚠️ Icono "${iconNameFormatted}" no encontrado en lucide-react. Usando icono por defecto.`
    );
    return HelpCircle;
  } catch (error) {
    console.error(
      `❌ Error importando icono "${iconName}":`,
      error instanceof Error ? error.message : String(error)
    );
    return HelpCircle;
  }
}

/**
 * Versión síncrona que retorna HelpCircle inmediatamente
 * Usa para SSR o cuando necesitas resultado inmediato
 * NO hace import dinámico
 */
export function getIconComponentSync(
  iconName?: string | null
): LucideIcon {
  if (!iconName) {
    return HelpCircle;
  }

  // En SSR o contextos síncronos, siempre retorna HelpCircle
  // El cliente debería usar getIconComponentAsync
  return HelpCircle;
}

/**
 * Agrupa rutas por categoría y subcategoría
 */
export interface SubcategoriaAgrupada {
  subcategoria: string;
  orden: number;
  rutas: Array<{
    id_modulo: number;
    codigo: string;
    nombre: string;
    path: string;
    icono?: string | null;
    categoria: string;
    subcategoria?: string | null;
    orden_visualizacion: number;
  }>;
}

export interface RutaAgrupada {
  categoria: string;
  orden: number;
  subcategorias: SubcategoriaAgrupada[];
}

export function agruparRutasPorCategoria(
  rutas: Array<{
    id_modulo: number;
    codigo: string;
    nombre: string;
    path: string;
    icono?: string | null;
    categoria: string;
    orden_visualizacion: number;
  }>
): RutaAgrupada[] {
  // Esta función está deprecada, usa agruparRutasPorCategoriaYSubcategoria en su lugar
  // Se mantiene por compatibilidad hacia atrás
  type RutaConSubcategoria = typeof rutas[0] & { subcategoria?: string | null };
  return agruparRutasPorCategoriaYSubcategoria(rutas as RutaConSubcategoria[]);
}

/**
 * Agrupa rutas por categoría y subcategoría (nueva versión)
 * Si subcategoria es null, las rutas van directamente al nivel 2 (sin crear un nivel 3)
 * 
 * Comportamiento:
 * - Si ruta.subcategoria === null → Se agrupa como "__sin_subcategoria__"
 * - En el hook useSidebarRoutes, se detecta "__sin_subcategoria__" y expande las rutas directamente
 * - Resultado: Categoría → Ruta (sin nivel intermedio de subcategoría)
 * 
 * - Si ruta.subcategoria !== null → Se crea un nivel de subcategoría
 * - Resultado: Categoría → Subcategoría → Ruta
 */
export function agruparRutasPorCategoriaYSubcategoria(
  rutas: Array<{
    id_modulo: number;
    codigo: string;
    nombre: string;
    path: string;
    icono?: string | null;
    categoria: string;
    subcategoria?: string | null;
    orden_visualizacion: number;
  }>
): RutaAgrupada[] {
  // Crear un mapa de categorías
  const categoriasMap = new Map<string, RutaAgrupada>();

  rutas.forEach((ruta) => {
    const categoria = ruta.categoria || "Otros";
    const subcategoria = ruta.subcategoria || null; // null si no existe
    
    if (!categoriasMap.has(categoria)) {
      categoriasMap.set(categoria, {
        categoria,
        orden: ruta.orden_visualizacion || 999,
        subcategorias: [],
      });
    }

    const grupoCategoria = categoriasMap.get(categoria)!;

    // Si subcategoria es null, crearla como "null" para agrupar las rutas sin subcategoría
    const subcategoriaKey = subcategoria || "__sin_subcategoria__";

    // Encontrar o crear subcategoría
    let subgrupo = grupoCategoria.subcategorias.find(
      (s) => s.subcategoria === subcategoriaKey
    );

    if (!subgrupo) {
      subgrupo = {
        subcategoria: subcategoriaKey,
        orden: ruta.orden_visualizacion || 999,
        rutas: [],
      };
      grupoCategoria.subcategorias.push(subgrupo);
    }

    subgrupo.rutas.push(ruta);
  });

  // Convertir a array y ordenar
  return Array.from(categoriasMap.values())
    .sort((a, b) => a.orden - b.orden)
    .map((grupo) => ({
      ...grupo,
      subcategorias: grupo.subcategorias
        .map((subgrupo) => ({
          ...subgrupo,
          rutas: subgrupo.rutas.sort(
            (a, b) => (a.orden_visualizacion || 999) - (b.orden_visualizacion || 999)
          ),
        }))
        .sort((a, b) => a.orden - b.orden),
    }));
}
