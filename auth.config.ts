import type { NextAuthConfig } from "next-auth";
import credentials from "next-auth/providers/credentials";
import { LoginSchema } from "@/schemas/auth/loginSchema";
import type { LoginResponse } from "@/types/next-auth";

const API_URL = process.env.API_URL;

export default {
  providers: [
    credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const validatedFields = LoginSchema.safeParse(credentials);

        if (!validatedFields.success) {
          console.error("Error de validación:", validatedFields.error);
          return null;
        }

        const { email, password } = validatedFields.data;

        try {
          const res = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email,
              password
            }),
          });

          if (!res.ok) {
            console.error("Error de autenticación:", await res.text());
            return null;
          }

          const responseData: LoginResponse = await res.json();

          if (!responseData || !responseData.access_token) {
            return null;
          }

          // Extraer permisos (códigos) de las rutas del rol_activo
          const allPermissions = responseData.rol_activo?.rutas?.map(
            (ruta) => ruta.codigo
          ).filter(Boolean) || [];

          return {
            access_token: responseData.access_token,
            refresh_token: responseData.refresh_token,
            email: responseData.user.email,
            id_user: responseData.user.id_usuario,
            name: responseData.user.nombre_completo || responseData.user.nombre_usuario,
            user_data: responseData.user,
            roles: responseData.roles,
            rol_activo: responseData.rol_activo,
            permissions: allPermissions
          };
        } catch (error) {
          console.error("Error en authorize:", error);
          return null;
        }
      }
    })
  ],
} satisfies NextAuthConfig;