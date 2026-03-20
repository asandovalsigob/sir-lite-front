export interface IPatrullaBase {
  numeroPatrulla: string;
  placas: string;
  modelo: string;
  activo: boolean;
}

export type ICreatePatrulla = IPatrullaBase;

export type IUpdatePatrulla = Partial<IPatrullaBase>;

export interface IGetPatrullaResponse extends IPatrullaBase {
  idPatrulla: number;
  marca?: string;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
  _count: {
    infracciones: number;
  };
}
