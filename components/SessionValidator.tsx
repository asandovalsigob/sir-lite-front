"use client";

import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useTokenExpiration } from "@/hooks/useTokenExpiration";

export function SessionValidator({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const isRedirecting = useRef(false);
  
  // 🔍 Activar monitoreo de expiración de token
  useTokenExpiration();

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

    // ⚠️ CRÍTICO: Solo redirigir si NO estamos ya en login
    // Esto previene loops infinitos
    if ((status === "unauthenticated" || session?.error === "SessionExpired") && pathname !== "/login") {
      if (!isRedirecting.current) {
        console.log("🚨 SessionValidator - Redirigiendo por sesión inválida desde:", pathname);
        isRedirecting.current = true;
        router.replace("/login?expired=true");
      }
    }
  }, [session, status, router, pathname]);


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

  return <>{children}</>;
}