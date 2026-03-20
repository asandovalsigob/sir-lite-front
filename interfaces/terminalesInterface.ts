export interface ITerminalBase {
  codigo: string;
  nombre: string;
  descripcion: string;
  tipoTerminal: string;
  numeroSerie: string;
  macAddress: string;
  ipAsignada: string;
  ubicacionFisica: string;
  activa: boolean;
}

export type ICreateTerminal = ITerminalBase;

export type IUpdateTerminal = Partial<ITerminalBase>;

export interface IGetTerminalResponse extends ITerminalBase {
  idTerminal: number;
  idCaja: number | null;
  idUsuarioAsignado: number | null;
  fechaUltimaConexion: string | null;
  fechaCreacion: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
}
