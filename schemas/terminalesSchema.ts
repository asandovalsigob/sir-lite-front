import { z } from 'zod';

export const terminalSchema = z.object({
  codigo: z.string().min(1, 'El código es requerido'),
  nombre: z.string().min(1, 'El nombre es requerido'),
  descripcion: z.string().min(1, 'La descripción es requerida'),
  tipoTerminal: z.string().min(1, 'El tipo de terminal es requerido'),
  numeroSerie: z.string().min(1, 'El número de serie es requerido'),
  macAddress: z.string().min(1, 'La dirección MAC es requerida'),
  ipAsignada: z.string().min(1, 'La IP asignada es requerida'),
  ubicacionFisica: z.string().min(1, 'La ubicación física es requerida'),
  activa: z.boolean(),
});

export const terminalEditSchema = terminalSchema.partial();

export type TerminalFormData = z.infer<typeof terminalSchema>;
export type TerminalEditFormData = z.infer<typeof terminalEditSchema>;
