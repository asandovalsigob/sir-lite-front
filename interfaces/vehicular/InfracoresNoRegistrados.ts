
export interface InfractorNoRegistrado {
  idInfractorNoRegistrado: string;
  nombreCompleto: string;
  telefono: string;
  correo: string;
  tipoIdentificacion: "licencia" | "ine" | "pasaporte";
  numeroIdentificacion: string;
  fechaNacimiento?: string;
  genero?: string;
  observaciones?: string;
  idClasificacionLicencia?: number;
  fechaExpiracionLicencia?: string;
  fechaRegistro: Date;
  fechaUltimaActualizacion: Date | null;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  infracciones: any[]; // Aquí puedes definir una interfaz específica para las infracciones si es necesario
}

export interface IGetInfractoresNoRegistradosByNombreResponse {
  success: boolean;
  message: string;
  data: {
    nombre: string;
    infractores: InfractorNoRegistrado[];
    total: number;
  };
}

export interface IGetInfractoresNoRegistradosByIdentificacionResponse {
  success: boolean;
  message: string;
  data: {
    tipoIdentificacion: string;
    numeroIdentificacion: string;
    infractores: InfractorNoRegistrado[];
    total: number;
  };
}
