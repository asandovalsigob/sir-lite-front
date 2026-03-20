// Concepto individual simplificado (solo ID para la tabla)
export interface ConceptoSeleccionado {
  idTipoInfraccion: number;
  codigo: string;
  nombre: string;
  umas: number;
}

// Tipo de datos del formulario para evitar repetir any
export interface InfraccionFormValues {
  tipoMulta?: "vehicular" | "peatonal";
  tipoInfractor: "contribuyente" | "noRegistrado";
  contribuyenteId?: number;
  contribuyenteNombre?: string;
  infractorNombre?: string;
  infractorApellidoPaterno?: string;
  infractorApellidoMaterno?: string;
  infractorCURP?: string;
  vehiculoId?: number;
  vehiculoPlacas?: string;
  vehiculoMarca?: string;
  vehiculoModelo?: string;
  vehiculoAnio?: number;
  vehiculoColor?: string;
  ubicacionTexto: string;
  latitud?: number;
  longitud?: number;
  calle?: string;
  numeroExterior?: string;
  colonia?: string;
  municipio?: string;
  estado?: string;
  codigoPostal?: string;
  oficialId: number;
  oficialNombre?: string;
  patrullaId?: number;
  patrullaNumero?: string;
  conceptos: number[]; // Array de IDs de conceptos seleccionados
  folio: string;
  descripcion: string;
  tieneMalComportamiento?: boolean;
  motivoMalComportamiento?: string;
}
