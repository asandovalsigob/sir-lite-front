import { readdirSync } from 'fs';
import { join } from 'path';

export interface RouteInfo {
  path: string;
  name: string;
}

/**
 * Función recursiva para escanear directorios anidados
 */
function scanDirectory(dirPath: string, basePath: string = '', pathSegments: string[] = []): RouteInfo[] {
  const routes: RouteInfo[] = [];

  try {
    const entries = readdirSync(dirPath, { withFileTypes: true });

    // Verificar si el directorio actual tiene page.tsx
    const hasPageFile = entries.some(e =>
      e.isFile() && (e.name === 'page.tsx' || e.name === 'page.js')
    );

    if (hasPageFile && pathSegments.length > 0) {
      // Generar nombre jerárquico
      const segments = pathSegments.map(segment =>
        segment.charAt(0).toUpperCase() + segment.slice(1)
      );

      // Para rutas anidadas profundas, usar formato "Parent - Child"
      const name = segments.length > 1 ?
        `${segments.slice(0, -1).join(' - ')} - ${segments[segments.length - 1]}` :
        segments[0];

      routes.push({
        path: basePath,
        name: name
      });
    }

    // Escanear subdirectorios recursivamente
    for (const entry of entries) {
      if (entry.isDirectory() && !entry.name.startsWith('dev-')) {
        const subDirPath = join(dirPath, entry.name);
        const newBasePath = `${basePath}/${entry.name}`;
        const newPathSegments = [...pathSegments, entry.name];

        const subRoutes = scanDirectory(subDirPath, newBasePath, newPathSegments);
        routes.push(...subRoutes);
      }
    }
  } catch {
    console.warn(`No se pudo leer la carpeta: ${dirPath}`);
  }

  return routes;
}

/**
 * Analiza la estructura de carpetas en /app/(protected) para obtener todas las rutas protegidas
 */
export function getProtectedRoutes(): RouteInfo[] {
  const routes: RouteInfo[] = [];
  const protectedDir = join(process.cwd(), 'app', '(protected)');

  try {
    // Agregar ruta raíz de protected (/)
    routes.push({
      path: '/',
      name: 'Dashboard'
    });

    // Escanear todos los directorios recursivamente
    const allRoutes = scanDirectory(protectedDir);
    routes.push(...allRoutes);
  } catch {
    console.warn('No se pudo acceder a la carpeta (protected)');
  }

  return routes.sort((a, b) => a.path.localeCompare(b.path));
}

/**
 * Obtiene los paths de las rutas como array de strings
 */
export function getProtectedRoutePaths(): string[] {
  return getProtectedRoutes().map(route => route.path);
}