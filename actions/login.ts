"use server"

import { AuthError } from "next-auth"
import { LoginFormData, LoginSchema } from "@/schemas/auth/loginSchema"
import { signIn } from "@/auth"
import { DEFAULT_LOGIN_REDIRECT } from "@/routes"

export const login = async (values: LoginFormData) => {
    const validatedFields = LoginSchema.safeParse(values)

    if (!validatedFields.success) {
        return { error: "Todos los campos son requeridos." }
    }

    const { email, password } = validatedFields.data

    try {
        await signIn("credentials", {
            email,
            password,
            redirectTo: DEFAULT_LOGIN_REDIRECT,
            redirect: false
        });
        
        return { success: true };
        
    } catch (error) {
        console.error("Login error:", error);
        
    
        if (error instanceof Error && error.message === "NEXT_REDIRECT") {
            console.log("✅ Redirección exitosa detectada");
            return { success: true };
        }
        
        if (error instanceof AuthError) {
            switch (error.type) {
                case "CredentialsSignin":
                    return { error: "Email o contraseña incorrectos" }
                default:
                    return { error: "Error al iniciar sesión" }
            }
        }
        
        if (error instanceof Error) {
            return { error: error.message }
        }

        return { error: "Error desconocido al iniciar sesión" }
    }
}