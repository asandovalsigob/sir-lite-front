import NextAuth from "next-auth";
import { JWT } from "next-auth/jwt";
import authConfig from "./auth.config";
import { LoginResponse } from "./types/next-auth";

const API_URL = process.env.API_URL;

// Flag global para prevenir refreshes simultáneos
let isRefreshing = false;
let refreshPromise: Promise<JWT> | null = null;

async function refreshAccessToken(token: JWT): Promise<JWT> {
  // Si ya hay un refresh en progreso, esperar a que termine
  if (isRefreshing && refreshPromise) {
    console.log("⏳ Refresh ya en progreso - esperando...");
    return refreshPromise;
  }

  // Marcar que estamos haciendo refresh
  isRefreshing = true;
  
  refreshPromise = (async () => {
    try {
      console.log("🔄 Iniciando refresh de token...");
      
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refresh_token: token.refresh_token,
        }),
      });

      if (!response.ok) {
        console.error(`❌ Refresh falló con status ${response.status}`);
        
        if (response.status === 401) {
          console.log("🚨 Refresh token expirado - se requiere login");
          return {
            ...token,
            error: "RefreshTokenExpired",
          } as JWT;
        }
        return {
          ...token,
          error: "RefreshAccessTokenError",
        } as JWT;
      }

      const data: LoginResponse = await response.json();

      // Validar que la respuesta tenga la estructura esperada
      if (!data || !data.access_token || !data.user) {
        console.error("❌ Respuesta de refresh inválida:", data);
        return {
          ...token,
          error: "RefreshAccessTokenError",
        } as JWT;
      }

      // Extraer permisos de las rutas del rol_activo
      const allPermissions =
        data.rol_activo?.rutas?.map((ruta) => ruta.codigo)
          .filter(Boolean) || [];

      console.log("✅ Token refrescado exitosamente");

      return {
        ...token,
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        user_data: data.user,
        roles: data.roles,
        rol_activo: data.rol_activo,
        permissions: allPermissions,
        error: undefined, // Limpiar cualquier error previo
      } as JWT;
    } catch (error) {
      console.error("❌ Error refreshing token:", error);
      return {
        ...token,
        error: "RefreshAccessTokenError",
      } as JWT;
    } finally {
      // Limpiar flags
      isRefreshing = false;
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  pages: {
    signIn: "/login",
    error: "/error",
  },

  callbacks: {
    async signIn({ user }) {
      return Boolean(user);
    },

    async session({ session, token }) {
      // Si hay error de token, marcar sesión como expirada
      if (token?.error === "RefreshTokenExpired" || token?.error === "RefreshAccessTokenError") {
        console.log("🚨 Session callback - Token con error:", token.error);
        session.error = "SessionExpired";
        return session;
      }

      if (token) {
        session.access_token = token.access_token;
        session.refresh_token = token.refresh_token;
        session.user = {
          ...session.user,
          id_user: token.id_user,
          user_data: token.user_data,
          roles: token.roles,
          rol_activo: token.rol_activo,
          permissions: token.permissions,
        };
      }

      return session;
    },

    async jwt({ token, user, trigger, session }): Promise<JWT> {
      // Si hay usuario (login inicial), configurar token
      if (user) {
        console.log("🆕 Login inicial - creando nuevo token");
        return {
          ...token,
          access_token: user.access_token,
          refresh_token: user.refresh_token,
          id_user: user.id_user,
          name: user.name || "",
          email: user.email || "",
          user_data: user.user_data,
          roles: user.roles,
          rol_activo: user.rol_activo,
          permissions: user.permissions,
          error: undefined, // Asegurar que no hay errores en login nuevo
        } as JWT;
      }

      // Si se llama update() desde el cliente, actualizar el token
      if (trigger === "update" && session) {
        console.log("🔄 Actualizando token desde update():", session);
        return {
          ...token,
          permissions: session.user?.permissions || token.permissions,
          roles: session.user?.roles || token.roles,
          rol_activo: session.user?.rol_activo || token.rol_activo,
        } as JWT;
      }

      // ⚠️ Si el token ya tiene error, NO intentar refresh nuevamente
      if (token.error) {
        console.log("⚠️ Token con error existente, no se intenta refresh:", token.error);
        return token;
      }
      
      // Verificación del token del servidor
      if (token.access_token) {
        try {
          const payload = JSON.parse(atob(token.access_token.split(".")[1]));
          const currentTime = Math.floor(Date.now() / 1000);
          
          // Si el token YA expiró, marcar error inmediatamente
          if (payload.exp && currentTime >= payload.exp) {
            console.log("🚨 Token expirado - se requiere login");
            return {
              ...token,
              error: "RefreshTokenExpired",
            } as JWT;
          }
          
          // Si el token expira en menos de 10 minutos, hacer refresh
          // (Margen más conservador para evitar múltiples refreshes)
          if (payload.exp && currentTime > payload.exp - 600) {
            console.log("⏰ Token próximo a expirar - Intentando renovar (expira en", Math.floor((payload.exp - currentTime) / 60), "minutos)");
            return await refreshAccessToken(token);
          }
        } catch (error) {
          console.error("❌ Error parsing token:", error);
          return {
            ...token,
            error: "RefreshTokenExpired",
          } as JWT;
        }
      }

      return token;
    },
    // ✅ NUEVO: Agregar callback para redirigir en caso de error
    async redirect({ url, baseUrl }) {
      // Si la URL ya contiene el parámetro de sesión expirada, mantenerlo
      if (url.includes("expired=true")) {
        return url;
      }

      // Si es una URL relativa, usar baseUrl
      if (url.startsWith("/")) {
        return `${baseUrl}${url}`;
      }

      // Si la URL pertenece al mismo sitio, permitirla
      if (new URL(url).origin === baseUrl) {
        return url;
      }

      return baseUrl;
    },
  },

  session: { strategy: "jwt" },
  events: {
    async signOut() {
      console.log("Sesión cerrada");
    },
  },
  ...authConfig,
});
