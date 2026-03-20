
"use server";

import { VehiculoInfraccion, TipoIdentificacion } from "@/interfaces/vehicular/vehiculosInterface";
import { currentToken } from "@/lib/auth";
import { currentUser } from "@/lib/auth";

const API_URL = process.env.API_URL;

export async function getVehiculosInfraccionByPlaca(
  placas: string
): Promise<VehiculoInfraccion[]> {
  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/vehiculos-infraccion/buscar-por-placa?placa=${placas}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      console.error("❌ Error en búsqueda:", response.status, response.statusText);
      return [];
    }

    const data = await response.json();
    console.log("✅ Respuesta API búsqueda:", data);
    
    // La API retorna directamente un array
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("❌ Error al buscar vehículos:", error);
    return [];
  }
}

export interface CreateVehiculoPayload {
  tipoIdentificacion: TipoIdentificacion;
  placaCapturada?: string;
  numeroPermiso?: string;
  numeroEconomico?: string;
  tipoVehiculoCapturado: string;
  vin?: string;
  marcaCapturada?: string;
  submarcaCapturada?: string;
  modeloCapturado?: string;
  anioCapturado?: number;
  colorCapturado?: string;
  anioPermiso?: number;
  lugarExpedicion?: string;
  tipoServicio?: "PÚBLICO" | "PRIVADO";
  propietarioVehiculo?: string;
  usoVehiculoCapturado?: string;
  idEstadoExpedicion?: number;
  idMarcaNormalizada?: number;
  idColorNormalizado?: number;
  observaciones?: string;
}

export interface CreateVehiculoResponse {
  success: boolean;
  message: string;
  data?: VehiculoInfraccion;
  error?: string;
}

export async function createVehiculoInfraccion(
  payload: CreateVehiculoPayload
): Promise<CreateVehiculoResponse> {
  const token = await currentToken();
  const user = await currentUser();

  if (!user?.id_user) {
    return {
      success: false,
      message: "Usuario no autenticado",
      error: "No se pudo obtener la información del usuario",
    };
  }

  try {
    const response = await fetch(`${API_URL}/vehiculos-infraccion`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...payload,
        idUsuarioCreacion: user.id_user,
      }),
    });
    console.log("🚀 ~ createVehiculoInfraccion ~ response:", response)

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        message: "Error al crear el vehículo",
        error: errorData.message || "Error desconocido",
      };
    }

    const data = await response.json();
    return {
      success: true,
      message: "Vehículo creado correctamente",
      data,
    };
  } catch (error) {
    console.error("Error creando vehículo:", error);
    return {
      success: false,
      message: "Error al crear el vehículo",
      error: error instanceof Error ? error.message : "Error desconocido",
    };
  }
}

export async function updateVehiculoInfraccion(
  idVehiculoInfraccion: string,
  payload: Partial<CreateVehiculoPayload>
): Promise<CreateVehiculoResponse> {
  const token = await currentToken();

  if (!token) {
    return {
      success: false,
      message: "No autorizado",
      error: "Token no disponible",
    };
  }

  try {
    const response = await fetch(
      `${API_URL}/vehiculos-infraccion/${idVehiculoInfraccion}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        message: "Error al actualizar el vehículo",
        error: errorData.message || "Error desconocido",
      };
    }

    const data = await response.json();
    return {
      success: true,
      message: "Vehículo actualizado correctamente",
      data,
    };
  } catch (error) {
    console.error("Error actualizando vehículo:", error);
    return {
      success: false,
      message: "Error al actualizar el vehículo",
      error: error instanceof Error ? error.message : "Error desconocido",
    };
  }
}

export interface ConsultarVehiculoExternoRequest {
  placa: string;
  numeroSerie?: string;
}

export interface ConsultaVehiculoExterna {
  clasificacion: string;
  codigo: string;
  descripcion: string;
  estatus: string;
  linea: string;
  marca: string;
  modelo: string;
  motor: string;
  placa: string;
  serie: string;
  version: string;
}

export interface ConsultaVehiculoExternaData {
  consultaVehiculoReturn: ConsultaVehiculoExterna;
}

export interface ConsultarVehiculoExternoResponse {
  data?: ConsultaVehiculoExternaData;
  message: string;
  error?: boolean;
  status?: number;
}

export async function consultarVehiculoExterno(
  payload: ConsultarVehiculoExternoRequest
): Promise<ConsultarVehiculoExternoResponse> {
  if (!API_URL) {
    return { message: "Error de configuración", error: true };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/external-services/consultar-vehiculo`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
      body: JSON.stringify({
        placa: payload.placa,
        numeroSerie: payload.numeroSerie || undefined,
      }),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        message: (data as { message?: string } | null)?.message || "Error al consultar vehículo externo",
        error: true,
        status: response.status,
        data: (data as { data?: ConsultaVehiculoExternaData } | null)?.data,
      };
    }

    return {
      data: (data as { data?: ConsultaVehiculoExternaData } | null)?.data,
      message: (data as { message?: string } | null)?.message || "Consulta de vehículo externa realizada",
      status: response.status,
    };
  } catch (error) {
    console.error("❌ Error en consulta externa de vehículo:", error);
    return {
      message: "Error al consultar servicio externo",
      error: true,
    };
  }
}

export async function createVehiculoFromExternalData(
  externalData: ConsultaVehiculoExterna
): Promise<CreateVehiculoResponse> {
  const user = await currentUser();

  if (!user?.id_user) {
    return {
      success: false,
      message: "Usuario no autenticado",
      error: "No se pudo obtener la información del usuario",
    };
  }

  // Mapear datos externos a payload de creación
  const payload: CreateVehiculoPayload = {
    tipoIdentificacion: "placas",
    placaCapturada: externalData.placa,
    vin: externalData.serie,
    marcaCapturada: externalData.marca.replace(/"/g, "").trim(), // Remover comillas
    submarcaCapturada: externalData.linea,
    modeloCapturado: externalData.version,
    anioCapturado: parseInt(externalData.modelo),
    tipoVehiculoCapturado: externalData.clasificacion,
    observaciones: `Motor: ${externalData.motor} | Estatus padrón: ${externalData.estatus}`,
  };

  console.log("📋 Creando vehículo desde datos externos:", payload);
  return createVehiculoInfraccion(payload);
}