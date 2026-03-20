import { useState, useEffect } from 'react';
import { RouteInfo } from '@/lib/routes';

export function useProtectedRoutes() {
  const [routes, setRoutes] = useState<RouteInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRoutes() {
      try {
        const response = await fetch('/api/routes');

        if (response.ok) {
          const routesData = await response.json();
          setRoutes(routesData);
        }
      } catch (error) {
        console.error('Error al obtener las rutas:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchRoutes();
  }, []);

  return { routes, loading };
}