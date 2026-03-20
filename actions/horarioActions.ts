'use server';

import { currentToken } from '@/lib/auth';
import {
  IHorario,
  IHorarioWithCount,
  IHorarioWithDetails,
  IHorarioSimple,
  ICreateHorario,
  IUpdateHorario,
  IDeleteHorarioResponse,
  IUsoHorario
} from '@/interfaces/horarioInterfaces';

const API_URL = process.env.API_URL;

export async function getHorarios(): Promise<{
  data?: IHorarioSimple[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/horarios`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    if (!response.ok) {
      return {
        message: 'Error al obtener los horarios',
        error: true
      };
    }

    const data: IHorario[] = await response.json();

    return {
      data: data.map((horario) => ({
        id_horario: horario.id_horario,
        codigo: horario.codigo,
        nombre: horario.nombre,
        descripcion: horario.descripcion || undefined,
        tipo_horario: horario.tipo_horario,
        aplica_a_tipo: horario.aplica_a_tipo,
        activo: horario.activo
      })),
      message: 'Horarios obtenidos correctamente',
      error: false
    };
  } catch (error) {
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getHorariosWithCount(params?: {
  activo?: boolean;
  tipo_horario?: string;
  nombre?: string;
}): Promise<{
  data?: IHorarioWithCount[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();
  const queryParams = new URLSearchParams();

  if (params?.activo !== undefined) {
    queryParams.append('activo', params.activo.toString());
  }
  if (params?.tipo_horario) {
    queryParams.append('tipo_horario', params.tipo_horario);
  }
  if (params?.nombre) {
    queryParams.append('nombre', params.nombre);
  }

  const url = `${API_URL}/horarios${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    if (!response.ok) {
      return {
        message: 'Error al obtener los horarios',
        error: true
      };
    }

    const data: IHorarioWithCount[] = await response.json();

    return {
      data,
      message: 'Horarios obtenidos correctamente',
      error: false
    };
  } catch (error) {
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getHorariosActivos(): Promise<{
  data?: IHorario[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/horarios/activos`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    if (!response.ok) {
      return {
        message: 'Error al obtener horarios activos',
        error: true
      };
    }

    const data: IHorario[] = await response.json();

    return {
      data,
      message: 'Horarios activos obtenidos correctamente',
      error: false
    };
  } catch (error) {
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getHorarioById(id: number): Promise<{
  data?: IHorarioWithDetails;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/horarios/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    if (!response.ok) {
      return {
        message: 'Error al obtener el horario',
        error: true
      };
    }

    const data: IHorarioWithDetails = await response.json();

    return {
      data,
      message: 'Horario obtenido correctamente',
      error: false
    };
  } catch (error) {
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function createHorario(
  horario: ICreateHorario
): Promise<{
  data?: IHorario;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/horarios`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(horario),
      cache: 'no-store'
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    if (!response.ok) {
      try {
        const errorData = await response.json();
        return {
          message: errorData.message || 'Error al crear el horario',
          error: true
        };
      } catch {
        return {
          message: 'Error al crear el horario',
          error: true
        };
      }
    }

    const data: IHorario = await response.json();

    return {
      data,
      message: 'Horario creado correctamente',
      error: false
    };
  } catch (error) {
    return {
      message: 'Error al crear el horario',
      error: true
    };
  }
}

export async function updateHorario(
  horario: IUpdateHorario
): Promise<{
  data?: IHorario;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/horarios/${horario.id_horario}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(horario),
      cache: 'no-store'
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    if (!response.ok) {
      try {
        const errorData = await response.json();
        return {
          message: errorData.message || 'Error al actualizar el horario',
          error: true
        };
      } catch {
        return {
          message: 'Error al actualizar el horario',
          error: true
        };
      }
    }

    const data: IHorario = await response.json();

    return {
      data,
      message: 'Horario actualizado correctamente',
      error: false
    };
  } catch (error) {
    return {
      message: 'Error al actualizar el horario',
      error: true
    };
  }
}

export async function deleteHorario(
  id: number
): Promise<{
  data?: IDeleteHorarioResponse;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/horarios/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    if (!response.ok) {
      try {
        const errorData = await response.json();
        return {
          message: errorData.message || 'Error al eliminar el horario',
          error: true
        };
      } catch {
        return {
          message: 'Error al eliminar el horario',
          error: true
        };
      }
    }

    const data: IDeleteHorarioResponse = await response.json();

    return {
      data,
      message: data.message || 'Horario eliminado correctamente',
      error: false
    };
  } catch (error) {
    return {
      message: 'Error al eliminar el horario',
      error: true
    };
  }
}

export async function getUsoHorario(id: number): Promise<{
  data?: IUsoHorario;
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/horarios/${id}/uso`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    if (!response.ok) {
      return {
        message: 'Error al obtener el uso del horario',
        error: true
      };
    }

    const data: IUsoHorario = await response.json();

    return {
      data,
      message: 'Uso del horario obtenido correctamente',
      error: false
    };
  } catch (error) {
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getHorariosTipos(): Promise<{
  data?: string[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/horarios`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    if (!response.ok) {
      return {
        message: 'Error al obtener los horarios',
        error: true
      };
    }

    const data: IHorario[] = await response.json();
    const tiposUnicos = Array.from(new Set(data.map((horario) => horario.tipo_horario)));

    return {
      data: tiposUnicos as string[],
      message: 'Tipos de horario obtenidos correctamente',
      error: false
    };
  } catch (error) {
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}

export async function getHorariosAplicaTipos(): Promise<{
  data?: string[];
  message: string;
  error?: boolean;
}> {
  if (!API_URL) {
    return {
      message: 'Error de configuración del servidor',
      error: true
    };
  }

  const token = await currentToken();

  try {
    const response = await fetch(`${API_URL}/horarios`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      cache: 'no-store'
    });

    if (response.status === 500) {
      return {
        message: 'Error del servidor',
        error: true
      };
    }

    if (!response.ok) {
      return {
        message: 'Error al obtener los horarios',
        error: true
      };
    }

    const data: IHorario[] = await response.json();
    const aplicaTiposUnicos = Array.from(new Set(data.map((horario) => horario.aplica_a_tipo)));

    return {
      data: aplicaTiposUnicos as string[],
      message: 'Tipos de aplicación obtenidos correctamente',
      error: false
    };
  } catch (error) {
    return {
      message: 'Error al procesar la petición',
      error: true
    };
  }
}
