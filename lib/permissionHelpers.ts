import {
  ICreatePermiso,
  IUpdatePermiso,
  ILimitacionHorario,
  ILimitacionTerritorial,
  ICondicionesEspeciales,
} from '@/interfaces/permisoInterfaces';

/**
 * Verifica si un objeto de limitación horaria está vacío
 */
function isEmptyLimitacionHorario(
  limitacion?: ILimitacionHorario
): boolean {
  if (!limitacion) return true;

  return (
    (!limitacion.dias_permitidos || limitacion.dias_permitidos.length === 0) &&
    !limitacion.hora_inicio &&
    !limitacion.hora_fin &&
    !limitacion.zona_horaria &&
    (!limitacion.excepciones || Object.keys(limitacion.excepciones).length === 0)
  );
}

/**
 * Verifica si un objeto de limitación territorial está vacío
 */
function isEmptyLimitacionTerritorial(
  limitacion?: ILimitacionTerritorial
): boolean {
  if (!limitacion) return true;

  return (
    (!limitacion.sucursales || limitacion.sucursales.length === 0) &&
    (!limitacion.departamentos || limitacion.departamentos.length === 0) &&
    (!limitacion.areas || limitacion.areas.length === 0) &&
    (!limitacion.restricciones_ip || limitacion.restricciones_ip.length === 0)
  );
}

/**
 * Verifica si un objeto de condiciones especiales está vacío
 */
function isEmptyCondicionesEspeciales(
  condiciones?: ICondicionesEspeciales
): boolean {
  if (!condiciones) return true;

  return (
    !condiciones.max_transacciones_dia &&
    !condiciones.max_monto_transaccion &&
    !condiciones.requiere_doble_validacion &&
    !condiciones.dias_espera_entre_transacciones &&
    (!condiciones.horarios_especiales || Object.keys(condiciones.horarios_especiales).length === 0) &&
    (!condiciones.alertas ||
      (!condiciones.alertas.notificar_supervisor_en_monto &&
       !condiciones.alertas.notificar_gerente_en_monto))
  );
}

/**
 * Limpia campos vacíos de un payload de creación de permiso
 * Solo envía los campos que tienen valores reales
 */
export function cleanCreatePermisoPayload(
  payload: ICreatePermiso
): ICreatePermiso {
  const cleaned: ICreatePermiso = {
    id_rol: payload.id_rol,
    id_modulo_accion: payload.id_modulo_accion,
    permitido: payload.permitido,
  };

  // Solo agregar campos opcionales si tienen valores
  if (payload.limitacion_monetaria !== undefined && payload.limitacion_monetaria !== null) {
    cleaned.limitacion_monetaria = payload.limitacion_monetaria;
  }

  if (payload.limitacion_horario && !isEmptyLimitacionHorario(payload.limitacion_horario)) {
    cleaned.limitacion_horario = payload.limitacion_horario;
  }

  if (payload.limitacion_territorial && !isEmptyLimitacionTerritorial(payload.limitacion_territorial)) {
    cleaned.limitacion_territorial = payload.limitacion_territorial;
  }

  if (payload.requiere_autorizacion !== undefined) {
    cleaned.requiere_autorizacion = payload.requiere_autorizacion;
  }

  if (payload.nivel_autorizacion_requerido) {
    cleaned.nivel_autorizacion_requerido = payload.nivel_autorizacion_requerido;
  }

  if (payload.condiciones_especiales && !isEmptyCondicionesEspeciales(payload.condiciones_especiales)) {
    cleaned.condiciones_especiales = payload.condiciones_especiales;
  }

  if (payload.activo !== undefined) {
    cleaned.activo = payload.activo;
  }

  return cleaned;
}

/**
 * Limpia campos vacíos de un payload de actualización de permiso
 * Solo envía los campos que tienen valores reales
 */
export function cleanUpdatePermisoPayload(
  payload: IUpdatePermiso
): IUpdatePermiso {
  const cleaned: IUpdatePermiso = {
    id_permiso: payload.id_permiso,
  };

  // Solo agregar campos que tienen valores definidos
  if (payload.permitido !== undefined) {
    cleaned.permitido = payload.permitido;
  }

  if (payload.limitacion_monetaria !== undefined && payload.limitacion_monetaria !== null) {
    cleaned.limitacion_monetaria = payload.limitacion_monetaria;
  }

  if (payload.limitacion_horario && !isEmptyLimitacionHorario(payload.limitacion_horario)) {
    cleaned.limitacion_horario = payload.limitacion_horario;
  }

  if (payload.limitacion_territorial && !isEmptyLimitacionTerritorial(payload.limitacion_territorial)) {
    cleaned.limitacion_territorial = payload.limitacion_territorial;
  }

  if (payload.requiere_autorizacion !== undefined) {
    cleaned.requiere_autorizacion = payload.requiere_autorizacion;
  }

  if (payload.nivel_autorizacion_requerido) {
    cleaned.nivel_autorizacion_requerido = payload.nivel_autorizacion_requerido;
  }

  if (payload.condiciones_especiales && !isEmptyCondicionesEspeciales(payload.condiciones_especiales)) {
    cleaned.condiciones_especiales = payload.condiciones_especiales;
  }

  if (payload.activo !== undefined) {
    cleaned.activo = payload.activo;
  }

  return cleaned;
}
