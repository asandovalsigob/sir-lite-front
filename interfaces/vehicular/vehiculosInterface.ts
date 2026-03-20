
// Tipo para tipoIdentificacion según especificación del backend
export type TipoIdentificacion = "placas" | "sin_placas" | "permiso_provisional" | "permiso_menores_edad" | "placas_americanas";

export interface VehiculoInfraccion {
  idVehiculoInfraccion: number;
  tipoIdentificacion: TipoIdentificacion;
  placaCapturada: string | null;
  numeroPermiso: string | null;
  numeroEconomico: string | null;
  marcaCapturada: string | null;
  submarcaCapturada: string | null;
  modeloCapturado: string | null;
  anioCapturado: number | null;
  colorCapturado: string | null;
  tipoVehiculoCapturado: string | null;
  vin: string | null;
  anioPermiso: number | null;
  lugarExpedicion: string | null;
  tipoServicio: "PÚBLICO" | "PRIVADO";
  propietarioVehiculo: string | null;
  usoVehiculoCapturado: string | null;
  idMarcaNormalizada: number | null;
  idSubmarcaNormalizada: number | null;
  idModeloNormalizado: number | null;
  idAnioNormalizado: number | null;
  idColorNormalizado: number | null;
  idTipoVehiculoNormalizado: number | null;
  idUsoVehiculoNormalizado: number | null;
  idEstadoExpedicion: number | null;
  estadoNormalizacion: string;
  fechaRegistro: string;
  fechaUltimaActualizacion: string;
  idUsuarioCreacion: number;
  idUsuarioUltimaActualizacion: number | null;
  observaciones: string | null;
  marcas_vehiculo_normalizada: string | null;
  submarcas_vehiculo_normalizada: string | null;
  modelos_vehiculo_normalizado: string | null;
  anios_vehiculo_normalizado: string | null;
  colores_vehiculo_normalizado: string | null;
  tipos_vehiculo_normalizado: string | null;
  usos_vehiculo_normalizado: string | null;
  estado_expedicion: {
    idEstado: number;
    nombreEstado: string;
    claveEstado: string;
    abreviatura: string;
    activo: boolean;
    fechaRegistro: string;
  } | null;
}

export interface IGetVehiculosInfraccionResponse {
  data: VehiculoInfraccion[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
