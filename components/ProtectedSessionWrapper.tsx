"use client";

import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ErrorState } from "./shared/ErrorState";

interface IRuta {
  id_modulo: number;
  codigo: string;
  nombre: string;
  path: string;
  icono: string;
  categoria: string;
  orden_visualizacion: number;
}

interface ProtectedSessionWrapperProps {
  children: React.ReactNode;
}

export function ProtectedSessionWrapper({
  children,
}: ProtectedSessionWrapperProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const isRedirecting = useRef(false);

  // ✅ Verificar si el usuario tiene acceso a la ruta actual
  const hasAccessToRoute = (): boolean => {
    const pathnameNormalizado = pathname.toLowerCase().trim();

    // ✅ Rutas públicas que siempre tienen acceso
    const publicRoutes = ["/", "/dashboard", "/dev-50d4477e-f133-48e3-806e-aa7616cf56ae"];
    if (publicRoutes.includes(pathnameNormalizado)) {
      return true;
    }

    // ✅ Super Admins tienen acceso a todo
    const isSuperAdmin = session?.user?.roles?.some(
      (role) =>
        role?.nombre === "Super Administrador" ||
        role?.codigo === "SUPER_ADMIN"
    );
    if (isSuperAdmin) {
      return true;
    }

    if (!session?.user?.rol_activo?.rutas) {
      console.warn("❌ No hay rutas disponibles en la sesión");
      return false;
    }

    const userRoutes = session.user.rol_activo.rutas as IRuta[];

    // Buscar si la ruta actual coincide con alguna de las rutas permitidas
    const hasAccess = userRoutes.some((ruta) => {
      // Normalizar ambas rutas para comparación
      const rutaNormalizada = ruta.path.toLowerCase().trim();

      // Verificar si la ruta coincide exactamente o es una subruta
      return (
        rutaNormalizada === pathnameNormalizado ||
        pathnameNormalizado.startsWith(rutaNormalizada + "/")
      );
    });

    return hasAccess;
  };

  // ✅ Interceptar botón "atrás" del navegador
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (status === "unauthenticated" && !isRedirecting.current) {
        e.preventDefault();
        isRedirecting.current = true;
        window.history.pushState(null, "", "/login?expired=true");
        router.replace("/login?expired=true");
      }
    };

    // Agregar estado inicial al historial
    if (status === "authenticated") {
      window.history.pushState(null, "", window.location.href);
    }

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [status, router]);

  // ✅ Verificar sesión en cada cambio de ruta
  useEffect(() => {
    if (status === "loading" || isRedirecting.current) return;

    if (status === "unauthenticated" || session?.error === "SessionExpired") {
      isRedirecting.current = true;
      // Usar replace para no agregar al historial
      router.replace("/login?expired=true");
    }
  }, [session, status, router, pathname]);

  useEffect(() => {
    if (status === "loading" || isRedirecting.current) return;

    if (status === "authenticated" && !hasAccessToRoute()) {
      // El usuario no tiene acceso a esta ruta
      console.warn(`⚠️ Usuario sin permisos para acceder a: ${pathname}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, status, session?.user?.rol_activo?.rutas]);

  // ✅ Prevenir que se muestre contenido mientras se verifica
  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse">Verificando sesión...</div>
      </div>
    );
  }

  // No mostrar nada si no hay sesión
  if (status === "unauthenticated" || session?.error === "SessionExpired") {
    return null;
  }

  // ✅ Si el usuario NO tiene acceso a la ruta actual, mostrar alerta
  if (status === "authenticated" && !hasAccessToRoute()) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-linear-to-br from-[#f8f6f2] to-[#f1ebe1] p-4">
        <ErrorState
          title="Acceso Denegado"
          message="No tienes permisos para acceder a esta página. Contacta con tu administrador si crees que esto es un error."
        />
      </div>
    );
  }

  return <>{children}</>;
}
