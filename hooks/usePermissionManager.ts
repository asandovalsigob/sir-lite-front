import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  IPermiso,
  ILimitacionHorario,
  ILimitacionTerritorial,
  ICondicionesEspeciales,
} from '@/interfaces/permisoInterfaces';
import { IAccionWithCount } from '@/interfaces/accionInterfaces';
import { SelectedPermission } from '@/interfaces/rolePermissionsInterfaces';

interface PermissionChange {
  permission: SelectedPermission;
  isNew: boolean;
  hasChanges: boolean;
}

export const usePermissionManager = (
  allAcciones: IAccionWithCount[],
  existingPermissions: IPermiso[]
) => {
  const [selectedPermissions, setSelectedPermissions] = useState<SelectedPermission[]>([]);
  const [originalPermissions, setOriginalPermissions] = useState<SelectedPermission[]>([]);

  // Inicializar permisos cuando cambian los datos
  useEffect(() => {
    if (allAcciones.length > 0) {
      const initialPermissions: SelectedPermission[] = allAcciones.map((accion) => {
        const existingPermiso = existingPermissions.find(
          (permiso) => permiso.id_modulo_accion === accion.id_modulo_accion
        );

        return {
          id_permiso: existingPermiso?.id_permiso,
          id_modulo_accion: accion.id_modulo_accion,
          permitido: existingPermiso ? existingPermiso.permitido : false,
          limitacion_monetaria: existingPermiso?.limitacion_monetaria ?? undefined,
          limitacion_horario: existingPermiso?.limitacion_horario || {
            dias_permitidos: [],
            hora_inicio: '',
            hora_fin: '',
            zona_horaria: '',
          },
          limitacion_territorial: existingPermiso?.limitacion_territorial || {
            sucursales: [],
            departamentos: [],
            areas: [],
            restricciones_ip: [],
          },
          requiere_autorizacion: existingPermiso?.requiere_autorizacion || accion.requiere_autorizacion,
          nivel_autorizacion_requerido: existingPermiso?.nivel_autorizacion_requerido ?? null,
          condiciones_especiales: existingPermiso?.condiciones_especiales || {
            max_transacciones_dia: undefined,
            max_monto_transaccion: undefined,
            requiere_doble_validacion: false,
            dias_espera_entre_transacciones: undefined,
          },
          activo: existingPermiso?.activo ?? true,
        };
      });

      setSelectedPermissions(initialPermissions);
      // Guardar snapshot del estado original
      setOriginalPermissions(JSON.parse(JSON.stringify(initialPermissions)));
    }
  }, [allAcciones, existingPermissions]);

  // Detectar qué permisos han cambiado
  const changedPermissions = useMemo((): PermissionChange[] => {
    return selectedPermissions
      .map((current) => {
        const original = originalPermissions.find(
          (p) => p.id_modulo_accion === current.id_modulo_accion
        );

        if (!original) {
          return {
            permission: current,
            isNew: true,
            hasChanges: true,
          };
        }

        // Comparar si hay cambios usando JSON.stringify
        const hasChanges = JSON.stringify(original) !== JSON.stringify(current);

        return {
          permission: current,
          isNew: false,
          hasChanges,
        };
      })
      .filter((change) => change.hasChanges); // Solo los que cambiaron
  }, [selectedPermissions, originalPermissions]);

  // Funciones para modificar permisos
  const updatePermission = useCallback((accionId: number, updates: Partial<SelectedPermission>) => {
    setSelectedPermissions((prev) =>
      prev.map((p) =>
        p.id_modulo_accion === accionId
          ? { ...p, ...updates }
          : p
      )
    );
  }, []);

  const togglePermission = useCallback((accionId: number, permitido: boolean) => {
    updatePermission(accionId, { permitido });
  }, [updatePermission]);

  const updateMonetaria = useCallback((accionId: number, value: number | undefined) => {
    updatePermission(accionId, { limitacion_monetaria: value });
  }, [updatePermission]);

  const updateHorario = useCallback((
    accionId: number,
    field: keyof ILimitacionHorario,
    value: string | string[]
  ) => {
    setSelectedPermissions((prev) =>
      prev.map((p) => {
        if (p.id_modulo_accion !== accionId) return p;
        const currentHorario = (p.limitacion_horario || {
          dias_permitidos: [],
          hora_inicio: '',
          hora_fin: '',
          zona_horaria: '',
        }) as ILimitacionHorario;
        return {
          ...p,
          limitacion_horario: {
            ...currentHorario,
            [field]: value,
          },
        };
      })
    );
  }, []);

  const updateTerritorial = useCallback((
    accionId: number,
    field: keyof ILimitacionTerritorial,
    value: string[]
  ) => {
    setSelectedPermissions((prev) =>
      prev.map((p) => {
        if (p.id_modulo_accion !== accionId) return p;
        const currentTerritorial = (p.limitacion_territorial || {
          sucursales: [],
          departamentos: [],
          areas: [],
          restricciones_ip: [],
        }) as ILimitacionTerritorial;
        return {
          ...p,
          limitacion_territorial: {
            ...currentTerritorial,
            [field]: value.map((item) => item.toUpperCase()),
          },
        };
      })
    );
  }, []);

  const updateCondiciones = useCallback((
    accionId: number,
    field: keyof ICondicionesEspeciales,
    value: number | boolean | undefined
  ) => {
    setSelectedPermissions((prev) =>
      prev.map((p) => {
        if (p.id_modulo_accion !== accionId) return p;
        const currentCondiciones = (p.condiciones_especiales || {
          max_transacciones_dia: undefined,
          max_monto_transaccion: undefined,
          requiere_doble_validacion: false,
          dias_espera_entre_transacciones: undefined,
        }) as ICondicionesEspeciales;
        return {
          ...p,
          condiciones_especiales: {
            ...currentCondiciones,
            [field]: value,
          },
        };
      })
    );
  }, []);

  const updateAutorizacion = useCallback((
    accionId: number,
    field: 'requiere_autorizacion' | 'nivel_autorizacion_requerido',
    value: boolean | string | null
  ) => {
    updatePermission(accionId, { [field]: value });
  }, [updatePermission]);

  const toggleModulePermissions = useCallback((accionIds: number[], permitido: boolean) => {
    setSelectedPermissions((prev) =>
      prev.map((p) =>
        accionIds.includes(p.id_modulo_accion)
          ? { ...p, permitido }
          : p
      )
    );
  }, []);

  const getPermission = useCallback((accionId: number) => {
    return selectedPermissions.find((p) => p.id_modulo_accion === accionId);
  }, [selectedPermissions]);

  return {
    selectedPermissions,
    changedPermissions,
    updatePermission,
    togglePermission,
    updateMonetaria,
    updateHorario,
    updateTerritorial,
    updateCondiciones,
    updateAutorizacion,
    toggleModulePermissions,
    getPermission,
  };
};
