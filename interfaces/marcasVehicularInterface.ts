/**
 * Interfaces para Marcas de Vehículos
 * Basado en respuesta API: POST/PATCH /marcas-vehiculo
 */

export interface IMarca {
  idMarca: number;
  codigo: string;
  nombre: string;
  activo: boolean;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
  _count?: {
    submarcas_vehiculo: number;
    vehiculos_infraccion_normalizada: number;
    vehiculos_oficiales: number;
  };
}

export interface ICreateMarca {
  codigo: string;
  nombre: string;
  activo?: boolean;
}

export interface IUpdateMarca {
  nombre?: string;
  activo?: boolean;
  idUsuarioUltimaActualizacion?: number;
}

export interface IDeleteMarcaResponse {
  message: string;
  marca: {
    idMarca: number;
    codigo: string;
    nombre: string;
    activo: boolean;
  };
}
