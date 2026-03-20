import { z } from "zod";

// Esquema de validación para empresas
export const empresaSchema = z.object({
    codigo: z.string().min(1, { message: "El código es obligatorio" }),
    nombre: z.string().min(1, { message: "El nombre es obligatorio" }),
    tipo: z.string().min(1, { message: "El tipo es obligatorio" }),
    timezone: z.string().min(1, { message: "La zona horaria es obligatoria" }),
    currency: z.string().min(1, { message: "La moneda es obligatoria" }),
    language: z.string().min(1, { message: "El idioma es obligatorio" }),
    fiscal_year_start: z.string()
        .min(1, { message: "El año fiscal de inicio es obligatorio" })
        .regex(/^\d{2}-\d{2}$/, { message: "El formato debe ser DD-MM (ejemplo: 01-01)" })
        .refine((date) => {
            const [day, month] = date.split('-').map(Number);
            return day >= 1 && day <= 31 && month >= 1 && month <= 12;
        }, { message: "Ingrese un día (01-31) y mes (01-12) válidos" }),
    activa: z.boolean(),
});

export type EmpresaFormData = z.infer<typeof empresaSchema>;

// Esquema específico para actualizar (sin código ni tipo que son read-only)
export const updateEmpresaSchema = z.object({
    nombre: z.string().min(1, { message: "El nombre es obligatorio" }),
    timezone: z.string().min(1, { message: "La zona horaria es obligatoria" }),
    currency: z.string().min(1, { message: "La moneda es obligatoria" }),
    language: z.string().min(1, { message: "El idioma es obligatorio" }),
    fiscal_year_start: z.string()
        .min(1, { message: "El año fiscal de inicio es obligatorio" })
        .regex(/^\d{2}-\d{2}$/, { message: "El formato debe ser DD-MM (ejemplo: 01-01)" })
        .refine((date) => {
            const [day, month] = date.split('-').map(Number);
            return day >= 1 && day <= 31 && month >= 1 && month <= 12;
        }, { message: "Ingrese un día (01-31) y mes (01-12) válidos" }),
    activa: z.boolean(),
});

export type UpdateEmpresaFormData = z.infer<typeof updateEmpresaSchema>;
