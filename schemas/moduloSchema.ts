import { z } from 'zod';

export const moduloSchema = z.object({
  codigo: z.string().min(1, 'El código es requerido'),
  nombre: z.string().min(1, 'El nombre es requerido'),
  descripcion: z.string().min(1, 'La descripción es requerida'),
  icono: z.string().optional(),
  categoria: z.string().min(1, 'La categoría es requerida'),
  subcategoria: z.string().optional(),
  orden_visualizacion: z.number().min(1, 'El orden de visualización debe ser mayor a 0'),
  activo: z.boolean(),
  path: z.string().optional(),
});

export const updateModuloSchema = z.object({
  nombre: z.string().min(1, 'El nombre es requerido').optional(),
  descripcion: z.string().min(1, 'La descripción es requerida').optional(),
  icono: z.string().optional(),
  categoria: z.string().min(1, 'La categoría es requerida').optional(),
  subcategoria: z.string().optional(),
  orden_visualizacion: z.number().min(1, 'El orden de visualización debe ser mayor a 0').optional(),
  activo: z.boolean().optional(),
});

// Schema completo para otros usos (mantener compatibilidad)
export const updateModuloFullSchema = z.object({
  codigo: z.string().optional(),
  nombre: z.string().min(1, 'El nombre es requerido').optional(),
  descripcion: z.string().min(1, 'La descripción es requerida').optional(),
  icono: z.string().optional(),
  categoria: z.string().optional(),
  orden_visualizacion: z.number().min(1, 'El orden de visualización debe ser mayor a 0').optional(),
  activo: z.boolean().optional(),
  path: z.string().optional(),
});

export type ModuloFormData = z.infer<typeof moduloSchema>;
export type UpdateModuloFormData = z.infer<typeof updateModuloSchema>;