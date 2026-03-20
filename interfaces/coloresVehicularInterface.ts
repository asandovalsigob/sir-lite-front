/**
 * Interfaces para Colores de Vehículos
 * Basado en respuesta API: GET/POST/PATCH /colores-vehiculo
 */

export interface IColor {
  idColor: number;
  codigo: string;
  nombre: string;
  codigoHex: string;
  activo: boolean;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
  _count?: {
    vehiculos_oficiales: number;
    vehiculos_infraccion_normalizado: number;
  };
}

export interface ICreateColor {
  codigo: string;
  nombre: string;
  codigoHex: string;
  activo?: boolean;
}

export interface IUpdateColor {
  nombre?: string;
  codigoHex?: string;
  activo?: boolean;
  idUsuarioUltimaActualizacion?: number;
}

export interface IDeleteColorResponse {
  message: string;
  color: {
    idColor: number;
    codigo: string;
    nombre: string;
    activo: boolean;
  };
}
