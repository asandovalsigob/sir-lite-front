export type DiaSemana = 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado' | 'domingo';

export interface IDiaHorario {
  entrada?: string;
  salida?: string;
  descanso_inicio?: string;
  descanso_fin?: string;
}

export interface IHorarioSemanal {
  lunes?: string | IDiaHorario | null;
  martes?: string | IDiaHorario | null;
  miercoles?: string | IDiaHorario | null;
  jueves?: string | IDiaHorario | null;
  viernes?: string | IDiaHorario | null;
  sabado?: string | IDiaHorario | null;
  domingo?: string | IDiaHorario | null;
}

export interface IHorario {
  id_horario: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  horario_semanal: IHorarioSemanal;
  tipo_horario: string;
  aplica_a_tipo: string;
  activo: boolean;
  fecha_creacion: string;
}


export interface IHorarioSimple {
  id_horario: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  tipo_horario: string;
  aplica_a_tipo: string;
  activo: boolean;
}

export interface IHorarioWithCount extends IHorario {
  _count: {
    usuariosMunicipalBase: number;
    usuariosMunicipalEspecifico: number;
  };
}

export interface IHorarioWithDetails extends IHorario {
  usuariosMunicipalBase: any[];
  usuariosMunicipalEspecifico: any[];
  _count: {
    usuariosMunicipalBase: number;
    usuariosMunicipalEspecifico: number;
  };
}

export interface ICreateHorario {
  codigo: string;
  nombre: string;
  descripcion?: string;
  horario_semanal: IHorarioSemanal;
  tipo_horario: string;
  aplica_a_tipo: string;
  activo: boolean;
}

export interface IUpdateHorario {
  id_horario: number;
  codigo?: string;
  nombre?: string;
  descripcion?: string;
  horario_semanal?: IHorarioSemanal;
  tipo_horario?: string;
  aplica_a_tipo?: string;
  activo?: boolean;
}

export interface IDeleteHorarioResponse {
  message: string;
  horario: IHorario;
}

export interface IUsoHorario {
  horario: {
    id_horario: number;
    codigo: string;
    nombre: string;
  };
  uso: {
    usuarios_base: number;
    usuarios_especifico: number;
    total: number;
  };
}
