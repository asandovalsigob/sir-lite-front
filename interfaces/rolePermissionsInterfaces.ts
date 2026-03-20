import { IAccionWithCount } from './accionInterfaces';
import { IRol } from './rolInterfaces';
import {
  IPermiso,
  ILimitacionHorario,
  ILimitacionTerritorial,
  ICondicionesEspeciales,
} from './permisoInterfaces';

export interface RolePermissionsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role: IRol | null;
}

export interface SelectedPermission {
  id_permiso?: number;
  id_modulo_accion: number;
  permitido: boolean;
  limitacion_monetaria?: number;
  limitacion_horario?: ILimitacionHorario;
  limitacion_territorial?: ILimitacionTerritorial;
  requiere_autorizacion?: boolean;
  nivel_autorizacion_requerido?: string | null;
  condiciones_especiales?: ICondicionesEspeciales;
  activo?: boolean;
}

export interface GroupedModulo {
  modulo: {
    id_modulo: number;
    nombre: string;
    descripcion?: string;
    categoria?: string;
  };
  acciones: IAccionWithCount[];
}

export interface DayOption {
  value: string;
  label: string;
}

export interface TimeZoneOption {
  value: string;
  label: string;
}

export interface PermissionChangeTracker {
  id_modulo_accion: number;
  id_permiso?: number;
  original: Partial<IPermiso> | null;
  current: Partial<IPermiso> | null;
  hasChanges: boolean;
}
