export interface Infraccion {
  idConfigReincidencia: number;
  idConcepto: number;
  numeroReincidencia: number;
  nombre: string;
  descripcion: string;
  periodoEvaluacionDias: number;
  tipoAccion: string;
  valorAccion: number;
  bloqueaDescuentos: boolean;
  requiereComparecencia: boolean;
  activo: boolean;
  fechaCreacion: Date;
  idUsuarioCreacion: string;
}

export interface CreateInfraccionInput {
  idConcepto: number;
  numeroReincidencia: number;
  nombre: string;
  descripcion: string;
  periodoEvaluacionDias: number;
  tipoAccion: string;
  valorAccion: number;
  bloqueaDescuentos: boolean;
  requiereComparecencia: boolean;
  activo: boolean;
}

export interface UpdateInfraccionInput extends Partial<CreateInfraccionInput> {
  idConfigReincidencia: number;
}

// tipos de Infracciones (Conceptos)
export interface ConceptoInfraccion {
  idTipoInfraccion: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  requiereVehiculo: boolean;
  activo: boolean;
  fechaCreacion: Date;
  fechaUltimaActualizacion: Date | null;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
}

export interface IGetConceptosInfraccionResponse {
  success: boolean;
  message: string;
  data: ConceptoInfraccion[];
}
