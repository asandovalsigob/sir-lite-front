/**
 * Interfaces para la gestión de evidencias de infracciones
 * Las evidencias se suben a través de FormData y se almacenan en S3
 */

export type CategoriaEvidencia = "PÚBLICA" | "PRIVADA";

/**
 * Información básica de la infracción en la evidencia
 */
export interface Infraccion {
  idInfraccion: number;
  folioBoleta: string;
  folio: string;
}

/**
 * Interfaz para el formulario local (antes de subir)
 * Usado en el componente EvidenciasUploader
 */
export interface EvidenciaLocal {
  id?: number;
  file: File;
  preview?: string;
  idCategoriaEvidencia?: number;
  ordenVisualizacion: number;
  descripcion: string;
}

/**
 * Respuesta del API para una evidencia individual
 * Incluye todos los metadatos y URLs del servidor
 * Retornada por:
 * - POST /evidencias-infraccion/upload/{idInfraccion}
 * - GET /evidencias-infraccion/infraccion/{idInfraccion}
 * - DELETE /evidencias-infraccion/{idEvidencia}
 */
export interface IEvidencia {
  idEvidencia: number;
  idInfraccion: number;
  tipoEvidencia: string; // "fotografia", "video", "pdf", etc.
  urlArchivo: string;
  urlThumbnail: string | null;
  nombreArchivo: string;
  tamanoBytes: string;
  formatoArchivo: string; // "jpeg", "pdf", etc.
  anchoPixeles: number | null;
  altoPixeles: number | null;
  categoriaEvidencia: CategoriaEvidencia;
  idCategoriaEvidencia: number | null; // ID de la categoría del catálogo
  descripcion: string | null;
  ordenVisualizacion: number;
  fechaCaptura: string | null;
  dispositivoCaptura: string | null;
  estadoRevision: string; // "pendiente", "aprobado", "rechazado"
  motivoRechazo: string | null;
  fechaRevision: string | null;
  idUsuarioRevision: number | null;
  hashArchivo: string;
  esOriginal: boolean;
  idEvidenciaOriginal: number | null;
  latitudExif: string | null;
  longitudExif: string | null;
  fechaRegistro: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
  infracciones?: Infraccion;
  categorias_evidencia?: {
    idCategoriaEvidencia: number;
    codigo: string;
    nombre: string;
    esPublico: boolean;
  } | null;
}

/**
 * Respuesta del endpoint GET /evidencias-infraccion/{id_evidencia}/signed-url
 * Contiene la URL firmada para visualizar el archivo (con expiración)
 */
export interface ISignedUrlResponse {
  evidencia: IEvidencia;
  signedUrl: string;
  expiresIn: number; // segundos (ej: 3600 = 1 hora)
}
