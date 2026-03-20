import { auth } from "@/auth";
import { NextRequest, NextResponse } from "next/server";

// Únicas rutas públicas permitidas
const publicRoutes = [
  "/login",
  "/api/auth", // APIs de NextAuth
];

const apiAuthPrefix = "/api/auth";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default auth((req: NextRequest & { auth: any }): Response | undefined => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const pathname = nextUrl.pathname;

  // ✅ MEJORADO: Permitir APIs de autenticación SIN procesamiento adicional
  if (pathname.startsWith(apiAuthPrefix)) {
    return undefined;
  }

  // Verificar si es ruta pública
  const isPublicRoute = publicRoutes.some(route => 
    pathname === route || pathname.startsWith(route)
  );

  // ⚠️ CRÍTICO: Si hay error de sesión Y NO estamos en login, redirigir
  // Esto previene loops infinitos cuando ya estamos en /login
  if (isLoggedIn && req.auth?.error === "SessionExpired") {
    if (pathname !== "/login") {
      console.log("🚨 Middleware - Sesión expirada, redirigiendo a login desde:", pathname);
      return NextResponse.redirect(new URL("/login?expired=true", nextUrl));
    }
    // Si ya estamos en login, permitir el acceso
    return undefined;
  }

  // ✅ Si no está autenticado y no es ruta pública, redirigir a login
  if (!isLoggedIn && !isPublicRoute) {
    if (pathname !== "/login") {
      console.log("🚫 Middleware - No autenticado, redirigiendo a login desde:", pathname);
      return NextResponse.redirect(new URL("/login", nextUrl));
    }
    return undefined;
  }

  // ✅ Si está autenticado y en login (sin error), redirigir a dashboard
  if (isLoggedIn && !req.auth?.error && pathname === "/login") {
    console.log("✅ Middleware - Usuario autenticado en login, redirigiendo a dashboard");
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  // ✅ Para rutas protegidas, agregar headers anti-caché
  if (isLoggedIn && !isPublicRoute) {
    const response = NextResponse.next();
    response.headers.set('Cache-Control', 'no-store, max-age=0');
    return response;
  }

  return undefined;
});

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};