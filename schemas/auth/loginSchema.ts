import { z } from 'zod';

export const LoginSchema = z.object({
    email: z.string().email({
        message: "El email debe ser válido."
    }),
    password: z.string().min(1, {
        message: "La contraseña es requerida."
    }),
});

export type LoginFormData = z.infer<typeof LoginSchema>