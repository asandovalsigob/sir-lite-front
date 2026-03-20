import { useSession } from "next-auth/react";
import { useMemo } from "react";

export interface MenuItem {
  id: string;
  label: string;
  codigo: string;
  path: string;
  icono?: string | null;
  categoria: string;
  subcategoria?: string | null;
  orden_visualizacion: number;
  subItems?: MenuItem[];
}

interface SubcategoriaAgrupada {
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

interface RutaAgrupada {
  categoria: string;
  orden: number;
  subcategorias: SubcategoriaAgrupada[];
}

/**
 * Agrupa rutas por categoría y subcategoría, manteniendo el orden de visualización
 *
 * Comportamiento:
 * - Si ruta.subcategoria === null → Se agrupa como "__sin_subcategoria__"
 * - En el hook, se detecta "__sin_subcategoria__" y expande las rutas directamente
 * - Resultado: Categoría → Ruta (sin nivel intermedio de subcategoría)
 *
 * - Si ruta.subcategoria !== null → Se crea un nivel de subcategoría
 * - Resultado: Categoría → Subcategoría → Ruta
 *
 * @param rutas - Array de módulos/rutas a agrupar
 * @returns Array de rutas agrupadas por categoría y subcategoría
 */
function agruparRutasPorCategoriaYSubcategoria(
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
  // Agrupar por categoría
  const categorias = new Map<string, Array<(typeof rutas)[0]>>();

  rutas.forEach((ruta) => {
    const categoria = ruta.categoria || "Otros";
    if (!categorias.has(categoria)) {
      categorias.set(categoria, []);
    }
    categorias.get(categoria)!.push(ruta);
  });

  // Convertir a estructura RutaAgrupada
  const rutasAgrupadas: RutaAgrupada[] = [];

  categorias.forEach((modulosCategoria, categoria) => {
    // Obtener el orden mínimo de la categoría
    const ordenCategoria = Math.min(
      ...modulosCategoria.map((m) => m.orden_visualizacion || 999)
    );

    // Agrupar por subcategoría
    const subcategorias = new Map<string, Array<(typeof rutas)[0]>>();

    modulosCategoria.forEach((modulo) => {
      // Si subcategoria es null, usar "__sin_subcategoria__" como clave
      const subcategoriaKey = modulo.subcategoria || "__sin_subcategoria__";
      if (!subcategorias.has(subcategoriaKey)) {
        subcategorias.set(subcategoriaKey, []);
      }
      subcategorias.get(subcategoriaKey)!.push(modulo);
    });

    // Convertir subcategorías a estructura SubcategoriaAgrupada
    const subcategoriasAgrupadas: SubcategoriaAgrupada[] = [];

    subcategorias.forEach((modulosSubcategoria, subcategoria) => {
      // Ordenar rutas por orden_visualizacion
      const rutasOrdenadas = modulosSubcategoria.sort(
        (a, b) =>
          (a.orden_visualizacion || 999) - (b.orden_visualizacion || 999)
      );

      // Usar el orden mínimo de las rutas
      const ordenSubcategoria = Math.min(
        ...rutasOrdenadas.map((m) => m.orden_visualizacion || 999)
      );

      subcategoriasAgrupadas.push({
        subcategoria,
        orden: ordenSubcategoria,
        rutas: rutasOrdenadas,
      });
    });

    // Ordenar subcategorías por orden
    subcategoriasAgrupadas.sort((a, b) => a.orden - b.orden);

    rutasAgrupadas.push({
      categoria,
      orden: ordenCategoria,
      subcategorias: subcategoriasAgrupadas,
    });
  });

  // Ordenar categorías por orden
  return rutasAgrupadas.sort((a, b) => a.orden - b.orden);
}

/**
 * Hook para obtener las rutas del sidebar basadas en el rol activo
 * Dinámicamente crea los items del menú desde rol_activo.rutas
 *
 * Estructura de niveles:
 * - Nivel 1: Categoría (siempre se crea)
 * - Nivel 2: Subcategoría (solo si subcategoria != null)
 * - Nivel 3: Ruta/Path
 *
 * Si subcategoria es null, la ruta va directamente al nivel 2 (sin pasar por subcategoría)
 */
export function useSidebarRoutes() {
  const { data: session } = useSession();

  // Rutas dinámicas del rol_activo
  const dynamicRoutes = useMemo((): MenuItem[] => {
    if (!session?.user?.rol_activo?.rutas) {
      return [];
    }

    const rutas = session.user.rol_activo.rutas;

    // Agrupar rutas por categoría y subcategoría
    const rutasAgrupadas = agruparRutasPorCategoriaYSubcategoria(rutas);

    // Convertir a estructura de MenuItem
    return rutasAgrupadas.map((grupo: RutaAgrupada): MenuItem => {
      const subItems: MenuItem[] = [];

      grupo.subcategorias.forEach((subgrupo) => {
        // Si es __sin_subcategoria__, agregar las rutas directamente sin crear un nivel
        if (subgrupo.subcategoria === "__sin_subcategoria__") {
          subgrupo.rutas.forEach((ruta) => {
            subItems.push({
              id: String(ruta.id_modulo),
              label: ruta.nombre,
              codigo: ruta.codigo,
              path: ruta.path,
              icono: ruta.icono,
              categoria: ruta.categoria,
              subcategoria: null,
              orden_visualizacion: ruta.orden_visualizacion,
            });
          });
        } else {
          // Si tiene subcategoría, crear un nivel intermedio
          subItems.push({
            id: `${grupo.categoria}-${subgrupo.subcategoria}`
              .toLowerCase()
              .replace(/\s+/g, "-"),
            label: subgrupo.subcategoria,
            codigo: subgrupo.subcategoria,
            path: "", // Las subcategorías no tienen path
            categoria: grupo.categoria,
            subcategoria: subgrupo.subcategoria,
            orden_visualizacion: subgrupo.orden,
            icono: null,
            subItems: subgrupo.rutas.map((ruta) => ({
              id: String(ruta.id_modulo),
              label: ruta.nombre,
              codigo: ruta.codigo,
              path: ruta.path,
              icono: ruta.icono,
              categoria: ruta.categoria,
              subcategoria: ruta.subcategoria,
              orden_visualizacion: ruta.orden_visualizacion,
            })),
          });
        }
      });

      return {
        id: grupo.categoria.toLowerCase().replace(/\s+/g, "-"),
        label: grupo.categoria,
        codigo: grupo.categoria,
        path: "", // Las categorías no tienen path
        categoria: grupo.categoria,
        orden_visualizacion: grupo.orden,
        icono: null,
        subItems,
      };
    });
  }, [session?.user?.rol_activo?.rutas]);

  return {
    routes: dynamicRoutes,
    rolActivo: session?.user?.rol_activo,
    isLoading: !session,
  };
}
