'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  Shield,
  Key,
  DollarSign,
  AlertTriangle,
  ArrowLeft,
  Save,
  ChevronDown,
  ChevronRight,
  Clock,
  MapPin,
  Check,
  Search,
  X,
} from 'lucide-react';
import { ButtonLoader } from '@/components/shared/Loaders';
import { IAccionWithCount } from '@/interfaces/accionInterfaces';
import { IPermiso, ICreatePermiso, IUpdatePermiso, ILimitacionHorario, ILimitacionTerritorial, ICondicionesEspeciales } from '@/interfaces/permisoInterfaces';
import {
  createPermiso,
  updatePermiso,
  getPermisosByRol,
  getPermisos,
} from '@/actions/permisoActions';
import { getAcciones } from '@/actions/accionActions';
import { useToast } from '@/components/ui/use-toast';
import { usePermissionManager } from '@/hooks/usePermissionManager';
import { cleanCreatePermisoPayload, cleanUpdatePermisoPayload } from '@/lib/permissionHelpers';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { RolePermissionsModalProps, GroupedModulo, DayOption, SelectedPermission } from '@/interfaces/rolePermissionsInterfaces';

const mexicoTimeZones = [
  { value: 'America/Mexico_City', label: 'Ciudad de México (CST, UTC-6)' },
  { value: 'America/Cancun', label: 'Cancún (EST, UTC-5)' },
  { value: 'America/Merida', label: 'Mérida (CST, UTC-6)' },
  { value: 'America/Monterrey', label: 'Monterrey (CST, UTC-6)' },
  { value: 'America/Chihuahua', label: 'Chihuahua (MST, UTC-7)' },
  { value: 'America/Hermosillo', label: 'Hermosillo (MST, UTC-7, sin DST)' },
  { value: 'America/Mazatlan', label: 'Mazatlán (MST, UTC-7)' },
  { value: 'America/Tijuana', label: 'Tijuana (PST, UTC-8)' },
  { value: 'America/Bahia_Banderas', label: 'Bahía Banderas (CST, UTC-6)' },
];

export const RolePermissionsModal = ({
  open,
  onOpenChange,
  role,
}: RolePermissionsModalProps) => {
  const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set());
  const [activeTab, setActiveTab] = useState('basico');
  const [openDaysPopover, setOpenDaysPopover] = useState<number | null>(null);
  const [openSucursalesPopover, setOpenSucursalesPopover] = useState<number | null>(null);
  const [openDepartamentosPopover, setOpenDepartamentosPopover] = useState<number | null>(null);
  const [openAreasPopover, setOpenAreasPopover] = useState<number | null>(null);
  const [moduleSearchTerm, setModuleSearchTerm] = useState('');
  const [sucursalesOptions, setSucursalesOptions] = useState<string[]>([]);
  const [departamentosOptions, setDepartamentosOptions] = useState<string[]>([]);
  const [areasOptions, setAreasOptions] = useState<string[]>([]);
  const [isNewSucursal, setIsNewSucursal] = useState<number | null>(null);
  const [isNewDepartamento, setIsNewDepartamento] = useState<number | null>(null);
  const [isNewArea, setIsNewArea] = useState<number | null>(null);
  const [newSucursalInput, setNewSucursalInput] = useState('');
  const [newDepartamentoInput, setNewDepartamentoInput] = useState('');
  const [newAreaInput, setNewAreaInput] = useState('');
  const [ipInputValue, setIpInputValue] = useState('');
  const [ipError, setIpError] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  const nivelesAutorizacion = ['supervisor', 'gerente', 'director'];
  const diasSemana: DayOption[] = [
    { value: 'lunes', label: 'Lunes' },
    { value: 'martes', label: 'Martes' },
    { value: 'miércoles', label: 'Miércoles' },
    { value: 'jueves', label: 'Jueves' },
    { value: 'viernes', label: 'Viernes' },
    { value: 'sábado', label: 'Sábado' },
    { value: 'domingo', label: 'Domingo' },
  ];


  const isValidIPv4 = (ip: string): boolean => {
    const ipv4Regex = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    return ipv4Regex.test(ip.trim());
  };

  useEffect(() => {
    if (!open) {
      setIsNewSucursal(null);
      setIsNewDepartamento(null);
      setIsNewArea(null);
      setNewSucursalInput('');
      setNewDepartamentoInput('');
      setNewAreaInput('');
      setIpInputValue('');
      setIpError(null);
    }
  }, [open]);

  const { data: territorialOptions } = useQuery({
    queryKey: ['territorial-options'],
    queryFn: async () => {
      const permisosRes = await getPermisos();

      if (!permisosRes.error && permisosRes.data) {
        const sucursalesSet = new Set<string>();
        const departamentosSet = new Set<string>();
        const areasSet = new Set<string>();

        permisosRes.data.forEach((perm: IPermiso) => {
          const territorial = perm.limitacion_territorial || {};
          territorial.sucursales?.forEach((s: string) => sucursalesSet.add(s.toUpperCase()));
          territorial.departamentos?.forEach((d: string) => departamentosSet.add(d.toUpperCase()));
          territorial.areas?.forEach((a: string) => areasSet.add(a.toUpperCase()));
        });

        return {
          sucursales: Array.from(sucursalesSet),
          departamentos: Array.from(departamentosSet),
          areas: Array.from(areasSet),
        };
      }
      throw new Error(permisosRes.message || 'No se pudieron cargar las opciones territoriales');
    },
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (territorialOptions) {
      setSucursalesOptions(territorialOptions.sucursales);
      setDepartamentosOptions(territorialOptions.departamentos);
      setAreasOptions(territorialOptions.areas);
    }
  }, [territorialOptions]);

  const { data: permissionsData } = useQuery({
    queryKey: ['role-permissions', role?.id_rol],
    queryFn: async () => {
      if (!role) throw new Error('Rol no válido');

      const [accionesRes, permisosRes] = await Promise.all([
        getAcciones(),
        getPermisosByRol(role.id_rol),
      ]);

      if (!accionesRes.error && accionesRes.data) {
        if (accionesRes.data.length === 0) {
          throw new Error('No hay acciones disponibles para asignar permisos');
        }

        const grouped = accionesRes.data.reduce((acc: Record<number, GroupedModulo>, accion: IAccionWithCount) => {
          const modulo = accion.modulo || accion.modulos;

          if (!modulo || !modulo.id_modulo) {
            return acc;
          }

          const modId = modulo.id_modulo;
          if (!acc[modId]) {
            acc[modId] = {
              modulo: modulo,
              acciones: [],
            };
          }
          acc[modId].acciones.push(accion);
          return acc;
        }, {});

        const modulosArray = Object.values(grouped);

        if (modulosArray.length === 0) {
          throw new Error('No se encontraron módulos para asignar permisos');
        }

        const allPermissions: SelectedPermission[] = accionesRes.data.map((accion: IAccionWithCount) => {
          const existingPermiso = permisosRes.data?.find(
            (permiso: IPermiso) => permiso.id_modulo_accion === accion.id_modulo_accion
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

        return {
          modulos: modulosArray,
          permissions: allPermissions,
          existingPermissions: permisosRes.data && Array.isArray(permisosRes.data) ? permisosRes.data : [],
        };
      }
      throw new Error(accionesRes.message || 'No se pudieron cargar los datos de permisos');
    },
    enabled: open && role !== null,
  });

  const modulos = useMemo(() => {
    return permissionsData?.modulos || [];
  }, [permissionsData?.modulos]);

  const existingPermissions = useMemo(() => {
    return permissionsData?.existingPermissions || [];
  }, [permissionsData?.existingPermissions]);

  const allAcciones = useMemo(() => {
    return permissionsData?.modulos.flatMap((m) => m.acciones) || [];
  }, [permissionsData?.modulos]);

  // Hook personalizado para manejar permisos con tracking de cambios
  const {
    selectedPermissions,
    changedPermissions,
    togglePermission,
    updateMonetaria,
    updateHorario,
    updateTerritorial,
    updateCondiciones,
    updateAutorizacion,
    toggleModulePermissions,
    getPermission,
  } = usePermissionManager(allAcciones, existingPermissions);

  const filteredModulos = useMemo(() => {
    if (!moduleSearchTerm) return modulos;

    const term = moduleSearchTerm.toLowerCase();
    return modulos.filter(
      (modulo) =>
        modulo.modulo.nombre.toLowerCase().includes(term) ||
        (modulo.modulo.descripcion && modulo.modulo.descripcion.toLowerCase().includes(term)) ||
        (modulo.modulo.categoria && modulo.modulo.categoria.toLowerCase().includes(term)) ||
        modulo.acciones.some(
          (accion) =>
            accion.nombre.toLowerCase().includes(term) ||
            (accion.descripcion && accion.descripcion.toLowerCase().includes(term))
        )
    );
  }, [modulos, moduleSearchTerm]);

  const toggleModule = (moduleId: number) => {
    setExpandedModules((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(moduleId)) {
        newSet.delete(moduleId);
      } else {
        newSet.add(moduleId);
      }
      return newSet;
    });
  };

  const handlePermissionChange = (accion: IAccionWithCount, permitido: boolean) => {
    togglePermission(accion.id_modulo_accion, permitido);
  };

  const handleModuleAllPermissionsChange = (modulo: GroupedModulo, permitido: boolean) => {
    const accionIds = modulo.acciones.map((a) => a.id_modulo_accion);
    toggleModulePermissions(accionIds, permitido);
  };

  const isModuleAllActionsPermitted = (modulo: GroupedModulo) => {
    return modulo.acciones.every((accion) =>
      selectedPermissions.find((p) => p.id_modulo_accion === accion.id_modulo_accion)?.permitido
    );
  };

  const isModuleSomeActionsPermitted = (modulo: GroupedModulo) => {
    return modulo.acciones.some((accion) =>
      selectedPermissions.find((p) => p.id_modulo_accion === accion.id_modulo_accion)?.permitido
    );
  };

  const isValidNumber = (value: string): boolean => {
    return /^\d+(\.\d{0,2})?$/.test(value) || value === '';
  };

  const handleMonetariaChange = (accionId: number, value: string) => {
    if (isValidNumber(value)) {
      updateMonetaria(accionId, value ? parseFloat(value) || undefined : undefined);
    }
  };

  const handleHorarioChange = (
    accionId: number,
    field: keyof ILimitacionHorario,
    value: string | string[]
  ) => {
    updateHorario(accionId, field, value);
  };

  const handleTerritorialChange = (
    accionId: number,
    field: keyof ILimitacionTerritorial,
    value: string[]
  ) => {
    updateTerritorial(accionId, field, value);
  };

  const handleCondicionesChange = (
    accionId: number,
    field: keyof ICondicionesEspeciales,
    value: number | boolean | undefined
  ) => {
    updateCondiciones(accionId, field, value);
  };

  const handleAutorizacionChange = (
    accionId: number,
    field: 'requiere_autorizacion' | 'nivel_autorizacion_requerido',
    value: boolean | string | null
  ) => {
    updateAutorizacion(accionId, field, value);
  };

  const getPermissionForAction = (accionId: number) => {
    return getPermission(accionId);
  };

  const isActionPermitted = (accionId: number) => {
    const permission = getPermissionForAction(accionId);
    return permission ? permission.permitido : false;
  };

  const savePermissionsMutation = useMutation({
    mutationFn: async () => {
      if (!role) throw new Error('Rol no válido');

      // Solo procesar permisos que cambiaron
      const operations = changedPermissions.map(async (change) => {
        const selected = change.permission;

        // Si el permiso tiene id_permiso, significa que YA EXISTE en la base de datos
        // (incluso si estaba inactivo o con permitido: false)
        if (selected.id_permiso) {
          const updatePayload: IUpdatePermiso = {
            id_permiso: selected.id_permiso,
            permitido: selected.permitido,
            limitacion_monetaria: selected.limitacion_monetaria,
            limitacion_horario: selected.limitacion_horario,
            limitacion_territorial: selected.limitacion_territorial,
            requiere_autorizacion: selected.requiere_autorizacion,
            nivel_autorizacion_requerido: selected.nivel_autorizacion_requerido ?? undefined,
            condiciones_especiales: selected.condiciones_especiales,
            activo: selected.activo,
          };

          // Limpiar campos vacíos antes de enviar
          const cleanedPayload = cleanUpdatePermisoPayload(updatePayload);
          return updatePermiso(cleanedPayload);
        }

        // Si es nuevo (no tiene id_permiso), hacer CREATE
        const createPayload: ICreatePermiso = {
          id_rol: role.id_rol,
          id_modulo_accion: selected.id_modulo_accion,
          permitido: selected.permitido,
          limitacion_monetaria: selected.limitacion_monetaria,
          limitacion_horario: selected.limitacion_horario,
          limitacion_territorial: selected.limitacion_territorial,
          requiere_autorizacion: selected.requiere_autorizacion ?? false,
          nivel_autorizacion_requerido: selected.nivel_autorizacion_requerido ?? undefined,
          condiciones_especiales: selected.condiciones_especiales,
          activo: selected.activo ?? true,
        };

        // Limpiar campos vacíos antes de enviar
        const cleanedPayload = cleanCreatePermisoPayload(createPayload);
        return createPermiso(cleanedPayload);
      });

      const results = await Promise.all(operations);

      const hasError = results.some((result) => result.error);
      if (hasError) {
        throw new Error('No se pudieron guardar algunos permisos');
      }

      return results;
    },
    onSuccess: () => {
      toast({
        title: 'Permisos guardados',
        description: 'Los permisos del rol se han actualizado correctamente',
      });
      onOpenChange(false);
      router.refresh();
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'No se pudieron guardar los permisos',
        variant: 'destructive',
      });
    },
  });

  const getCriticidadColor = (nivel: string) => {
    switch (nivel) {
      case 'alto':
        return 'bg-red-100 text-red-800';
      case 'medio':
        return 'bg-yellow-100 text-yellow-800';
      case 'bajo':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (!role) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-y-auto p-0 flex flex-col">
        <DialogHeader className="sticky top-0 z-50 bg-background border-b px-6 py-10">
          <div className='flex justify-between'>
            <div>
              <DialogTitle className="flex items-center">
                <div className="bg-amber-100 p-2 rounded-lg mr-3">
                  <Key className="w-5 h-5 text-amber-700" />
                </div>
                Asignar Permisos - {role.nombre}
              </DialogTitle>
              <DialogDescription>
                Gestione los permisos y restricciones para el rol seleccionado.
              </DialogDescription>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="destructive"
                onClick={() => onOpenChange(false)}
                disabled={savePermissionsMutation.isPending}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Cancelar
              </Button>
              <Button variant={"save"} onClick={() => savePermissionsMutation.mutate()} disabled={savePermissionsMutation.isPending}>
                {savePermissionsMutation.isPending ? (
                  <ButtonLoader />
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Guardar Permisos
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogHeader>


        <div className="space-y-6 px-6 py-4 overflow-y-auto">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Información del Rol
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <Label className="text-muted-foreground">Código</Label>
                  <p className="font-medium">{role.codigo}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Categoría</Label>
                  <p className="font-medium">{role.categoria || 'No definida'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Nivel</Label>
                  <p className="font-medium">{role.nivel || 'No definido'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Departamento</Label>
                  <p className="font-medium">{role.departamento || 'No definido'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Permisos por Módulo</span>
                <Badge variant="outline">
                  {selectedPermissions.filter((p) => p.permitido).length} permisos activos
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Buscar módulos por nombre, descripción, categoría o acciones..."
                    value={moduleSearchTerm}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setModuleSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                {moduleSearchTerm && (
                  <div className="text-xs text-muted-foreground mt-2">
                    {filteredModulos.length} de {modulos.length} módulos encontrados
                  </div>
                )}
              </div>

              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="basico">Vista Básica</TabsTrigger>
                  <TabsTrigger value="avanzado">Vista Avanzada</TabsTrigger>
                </TabsList>

                <TabsContent value="basico" className="space-y-4">
                  {filteredModulos.map((modulo) => (
                    <div key={modulo.modulo.id_modulo} className="border rounded-lg">
                      <div className="p-4 bg-muted/50">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div>
                              <div className="font-medium">{modulo.modulo.nombre}</div>
                              <div className="text-sm text-muted-foreground">
                                {modulo.modulo.descripcion}
                              </div>
                            </div>
                            <Badge variant="secondary">{modulo.modulo.categoria}</Badge>
                          </div>
                          <div className="flex items-center space-x-3">
                            <Badge variant="outline">
                              {modulo.acciones.filter((accion) => isActionPermitted(accion.id_modulo_accion)).length}/
                              {modulo.acciones.length}
                            </Badge>
                            <div className="flex items-center space-x-2">
                              <Switch
                                checked={isModuleAllActionsPermitted(modulo)}
                                onCheckedChange={(checked) =>
                                  handleModuleAllPermissionsChange(modulo, checked)
                                }
                              />
                              <Label className="text-sm">
                                {isModuleAllActionsPermitted(modulo)
                                  ? 'Todas activas'
                                  : isModuleSomeActionsPermitted(modulo)
                                    ? 'Algunas activas'
                                    : 'Todas inactivas'}
                              </Label>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 space-y-3">
                        {modulo.acciones.map((accion) => (
                          <div
                            key={accion.id_modulo_accion}
                            className="flex items-center justify-between p-3 border rounded-lg"
                          >
                            <div className="flex-1">
                              <div className="font-medium">{accion.nombre}</div>
                              <div className="text-sm text-muted-foreground">
                                {accion.descripcion}
                              </div>
                              <div className="flex space-x-2 mt-1">
                                <Badge
                                  variant="outline"
                                  className={getCriticidadColor(accion.nivel_criticidad)}
                                >
                                  {accion.nivel_criticidad}
                                </Badge>
                                {accion.requiere_autorizacion && (
                                  <Badge
                                    variant="outline"
                                    className="bg-blue-100 text-blue-800"
                                  >
                                    Requiere autorización
                                  </Badge>
                                )}
                                {!accion.activo && (
                                  <Badge variant="outline" className="bg-gray-100 text-gray-800">
                                    Inactivo
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center space-x-3">
                              <Switch
                                checked={isActionPermitted(accion.id_modulo_accion)}
                                onCheckedChange={(checked) =>
                                  handlePermissionChange(accion, checked)
                                }
                                disabled={!accion.activo}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="avanzado" className="space-y-4">
                  {filteredModulos.map((modulo) => (
                    <div key={modulo.modulo.id_modulo} className="border rounded-lg">
                      <div
                        onClick={() => toggleModule(modulo.modulo.id_modulo)}
                        className="w-full p-4 text-left flex items-center justify-between hover:bg-muted/50 cursor-pointer"
                      >
                        <div className="flex items-center space-x-3">
                          {expandedModules.has(modulo.modulo.id_modulo) ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                          <div>
                            <div className="font-medium">{modulo.modulo.nombre}</div>
                            <div className="text-sm text-muted-foreground">
                              {modulo.modulo.descripcion}
                            </div>
                          </div>
                          <Badge variant="secondary">{modulo.modulo.categoria}</Badge>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Badge variant="outline">
                            {modulo.acciones.filter((accion) => isActionPermitted(accion.id_modulo_accion)).length}/
                            {modulo.acciones.length} permisos
                          </Badge>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={isModuleAllActionsPermitted(modulo)}
                              onCheckedChange={(checked) =>
                                handleModuleAllPermissionsChange(modulo, checked)
                              }
                            />
                            <Label className="text-sm">
                              {isModuleAllActionsPermitted(modulo)
                                ? 'Todas activas'
                                : isModuleSomeActionsPermitted(modulo)
                                  ? 'Algunas activas'
                                  : 'Todas inactivas'}
                            </Label>
                          </div>
                        </div>
                      </div>

                      {expandedModules.has(modulo.modulo.id_modulo) && (
                        <div className="border-t p-4 space-y-4">
                          {modulo.acciones.map((accion) => {
                            const permission = getPermissionForAction(accion.id_modulo_accion);
                            const isPermitted = permission?.permitido || false;

                            return (
                              <div
                                key={accion.id_modulo_accion}
                                className="p-4 border rounded-lg space-y-4"
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <div className="font-medium flex items-center space-x-2">
                                      <span>{accion.nombre}</span>
                                      <Badge
                                        variant="outline"
                                        className={getCriticidadColor(accion.nivel_criticidad)}
                                      >
                                        {accion.nivel_criticidad}
                                      </Badge>
                                      {!accion.activo && (
                                        <Badge variant="outline" className="bg-gray-100 text-gray-800">
                                          Inactivo
                                        </Badge>
                                      )}
                                    </div>
                                    <div className="text-sm text-muted-foreground">
                                      {accion.descripcion}
                                    </div>
                                  </div>
                                  <div className="flex items-center space-x-3">
                                    <Switch
                                      checked={isPermitted}
                                      onCheckedChange={(checked) =>
                                        handlePermissionChange(accion, checked)
                                      }
                                      disabled={!accion.activo}
                                    />
                                    <Label>{isPermitted ? 'Permitido' : 'Denegado'}</Label>
                                  </div>
                                </div>

                                {isPermitted && (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-4 border-l-2 border-amber-200">
                                    {/* Límite Monetario */}
                                    <div className="space-y-3">
                                      <Label className="flex items-center space-x-2">
                                        <DollarSign className="w-4 h-4" />
                                        <span>Límite Monetario</span>
                                      </Label>
                                      <Input
                                        type="text"
                                        placeholder="0.00"
                                        className="text-right font-mono"
                                        value={permission?.limitacion_monetaria ?? ''}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                          handleMonetariaChange(accion.id_modulo_accion, e.target.value)
                                        }
                                      />
                                    </div>


                                    <div className="space-y-3">
                                      <Label className="flex items-center space-x-2">
                                        <AlertTriangle className="w-4 h-4" />
                                        <span>Requiere Autorización</span>
                                      </Label>
                                      <div className="flex items-center space-x-2">
                                        <Switch
                                          checked={permission?.requiere_autorizacion || false}
                                          onCheckedChange={(checked) =>
                                            handleAutorizacionChange(
                                              accion.id_modulo_accion,
                                              'requiere_autorizacion',
                                              checked
                                            )
                                          }
                                        />
                                        <Label>{permission?.requiere_autorizacion ? 'Sí' : 'No'}</Label>
                                      </div>
                                      {permission?.requiere_autorizacion && (
                                        <Select
                                          value={permission?.nivel_autorizacion_requerido || ''}
                                          onValueChange={(value) =>
                                            handleAutorizacionChange(
                                              accion.id_modulo_accion,
                                              'nivel_autorizacion_requerido',
                                              value || null
                                            )
                                          }
                                        >
                                          <SelectTrigger>
                                            <SelectValue placeholder="Nivel de autorización" />
                                          </SelectTrigger>
                                          <SelectContent>
                                            {nivelesAutorizacion.map((nivel) => (
                                              <SelectItem key={nivel} value={nivel}>
                                                {nivel}
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                      )}
                                    </div>

                                    <div className="space-y-3">
                                      <Label className="flex items-center space-x-2">
                                        <Clock className="w-4 h-4" />
                                        <span>Límite Horario</span>
                                      </Label>
                                      <Popover
                                        open={openDaysPopover === accion.id_modulo_accion}
                                        onOpenChange={(open) => {
                                          setOpenDaysPopover(open ? accion.id_modulo_accion : null);
                                        }}
                                      >
                                        <PopoverTrigger asChild>
                                          <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-expanded={openDaysPopover === accion.id_modulo_accion}
                                            className="w-full justify-between"
                                          >
                                            <span className="truncate">
                                              {permission?.limitacion_horario?.dias_permitidos?.length
                                                ? permission.limitacion_horario.dias_permitidos
                                                  .map(
                                                    (day) =>
                                                      diasSemana.find((d) => d.value === day)?.label || day
                                                  )
                                                  .join(', ')
                                                : 'Ningún día seleccionado'}
                                            </span>
                                            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                          </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[200px] p-0">
                                          <Command>
                                            <CommandInput placeholder="Buscar día..." />
                                            <CommandEmpty>No se encontraron días.</CommandEmpty>
                                            <CommandGroup>
                                              {diasSemana.map((dia) => (
                                                <CommandItem
                                                  key={dia.value}
                                                  value={dia.value}
                                                  onSelect={() => {
                                                    const currentDays =
                                                      permission?.limitacion_horario?.dias_permitidos || [];
                                                    const newDays = currentDays.includes(dia.value)
                                                      ? currentDays.filter((d) => d !== dia.value)
                                                      : [...currentDays, dia.value];
                                                    handleHorarioChange(
                                                      accion.id_modulo_accion,
                                                      'dias_permitidos',
                                                      newDays
                                                    );
                                                  }}
                                                >
                                                  <Check
                                                    className={cn(
                                                      'mr-2 h-4 w-4',
                                                      permission?.limitacion_horario?.dias_permitidos?.includes(dia.value)
                                                        ? 'opacity-100'
                                                        : 'opacity-0'
                                                    )}
                                                  />
                                                  {dia.label}
                                                </CommandItem>
                                              ))}
                                            </CommandGroup>
                                          </Command>
                                        </PopoverContent>
                                      </Popover>
                                      <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-2">
                                          <Label>Hora Inicio</Label>
                                          <Input
                                            type="time"
                                            placeholder="Ingrese hora inicio"
                                            value={permission?.limitacion_horario?.hora_inicio || ''}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                              handleHorarioChange(
                                                accion.id_modulo_accion,
                                                'hora_inicio',
                                                e.target.value
                                              )
                                            }
                                          />
                                        </div>
                                        <div className="space-y-2">
                                          <Label>Hora Fin</Label>
                                          <Input
                                            type="time"
                                            placeholder="Ingrese hora fin"
                                            value={permission?.limitacion_horario?.hora_fin || ''}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                              handleHorarioChange(
                                                accion.id_modulo_accion,
                                                'hora_fin',
                                                e.target.value
                                              )
                                            }
                                          />
                                        </div>
                                      </div>
                                      <div className="space-y-2">
                                        <Label>Zona Horaria</Label>
                                        <Select
                                          value={permission?.limitacion_horario?.zona_horaria || ''}
                                          onValueChange={(value) =>
                                            handleHorarioChange(
                                              accion.id_modulo_accion,
                                              'zona_horaria',
                                              value
                                            )
                                          }
                                        >
                                          <SelectTrigger className="border-gray-800">
                                            <SelectValue placeholder="Seleccionar zona horaria" />
                                          </SelectTrigger>
                                          <SelectContent>
                                            {mexicoTimeZones.map((tz) => (
                                              <SelectItem key={tz.value} value={tz.value}>
                                                {tz.label}
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                      </div>

                                      <div className="space-y-3 pt-4 border-t border-gray-200">
                                        <Label className="flex items-center space-x-2">
                                          <AlertTriangle className="w-4 h-4" />
                                          <span>Condiciones Especiales</span>
                                        </Label>
                                        <div className="space-y-3">
                                          <Label>Máx. Transacciones por Día</Label>
                                          <Input
                                            type="text"
                                            placeholder="Ingrese límite (solo números)"
                                            value={permission?.condiciones_especiales?.max_transacciones_dia ?? ''}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                              handleCondicionesChange(
                                                accion.id_modulo_accion,
                                                'max_transacciones_dia',
                                                e.target.value ? parseFloat(e.target.value) || undefined : undefined
                                              )
                                            }
                                          />
                                        </div>
                                        <div className="space-y-3">
                                          <Label>Máx. Monto por Transacción</Label>
                                          <Input
                                            type="text"
                                            placeholder="0.00"
                                            className="text-right font-mono"
                                            value={permission?.condiciones_especiales?.max_monto_transaccion ?? ''}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                              handleCondicionesChange(
                                                accion.id_modulo_accion,
                                                'max_monto_transaccion',
                                                e.target.value ? parseFloat(e.target.value) || undefined : undefined
                                              )
                                            }
                                          />
                                        </div>
                                        <div className="flex items-center space-x-2">
                                          <Switch
                                            checked={
                                              permission?.condiciones_especiales?.requiere_doble_validacion || false
                                            }
                                            onCheckedChange={(checked) =>
                                              handleCondicionesChange(
                                                accion.id_modulo_accion,
                                                'requiere_doble_validacion',
                                                checked
                                              )
                                            }
                                          />
                                          <Label>Requiere doble validación</Label>
                                        </div>
                                        <div className="space-y-3">
                                          <Label>Días de Espera entre Transacciones</Label>
                                          <Input
                                            type="text"
                                            placeholder="Ingrese los días de espera (solo números)"
                                            value={
                                              permission?.condiciones_especiales?.dias_espera_entre_transacciones ?? ''
                                            }
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                              handleCondicionesChange(
                                                accion.id_modulo_accion,
                                                'dias_espera_entre_transacciones',
                                                e.target.value ? parseFloat(e.target.value) || undefined : undefined
                                              )
                                            }
                                          />
                                        </div>
                                      </div>
                                    </div>

                                    <div className="space-y-3">
                                      <Label className="flex items-center space-x-2">
                                        <MapPin className="w-4 h-4" />
                                        <span>Límite Territorial</span>
                                      </Label>
                                      <div className="space-y-3">
                                        <Label>Sucursales</Label>
                                        <div className="flex flex-wrap gap-2 mb-2">
                                          {permission?.limitacion_territorial?.sucursales?.length ? (
                                            permission.limitacion_territorial.sucursales.map((sucursal) => (
                                              <Badge
                                                key={sucursal}
                                                variant="secondary"
                                                className="flex items-center gap-1"
                                              >
                                                {sucursal}
                                                <button
                                                  onClick={() => {
                                                    const currentSucursales =
                                                      permission?.limitacion_territorial?.sucursales || [];
                                                    const newSucursales = currentSucursales.filter(
                                                      (s) => s !== sucursal
                                                    );
                                                    handleTerritorialChange(
                                                      accion.id_modulo_accion,
                                                      'sucursales',
                                                      newSucursales
                                                    );
                                                  }}
                                                >
                                                  <X className="w-3 h-3" />
                                                </button>
                                              </Badge>
                                            ))
                                          ) : (
                                            <span className="text-sm text-muted-foreground">
                                              Ninguna sucursal seleccionada
                                            </span>
                                          )}
                                        </div>
                                        <Popover
                                          open={openSucursalesPopover === accion.id_modulo_accion}
                                          onOpenChange={(open) => {
                                            setOpenSucursalesPopover(open ? accion.id_modulo_accion : null);
                                          }}
                                        >
                                          <PopoverTrigger asChild>
                                            <Button
                                              variant="outline"
                                              role="combobox"
                                              aria-expanded={openSucursalesPopover === accion.id_modulo_accion}
                                              className="w-full justify-between"
                                            >
                                              Seleccionar sucursales
                                              <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                          </PopoverTrigger>
                                          <PopoverContent className="w-[200px] p-0">
                                            <Command>
                                              <CommandInput placeholder="Buscar sucursal..." />
                                              <CommandEmpty>No se encontraron sucursales. Crea una nueva.</CommandEmpty>
                                              <CommandGroup>
                                                {sucursalesOptions.map((sucursal) => (
                                                  <CommandItem
                                                    key={sucursal}
                                                    value={sucursal}
                                                    onSelect={() => {
                                                      const currentSucursales =
                                                        permission?.limitacion_territorial?.sucursales || [];
                                                      const newSucursales = currentSucursales.includes(sucursal)
                                                        ? currentSucursales.filter((s) => s !== sucursal)
                                                        : [...currentSucursales, sucursal];
                                                      handleTerritorialChange(
                                                        accion.id_modulo_accion,
                                                        'sucursales',
                                                        newSucursales
                                                      );
                                                    }}
                                                  >
                                                    <Check
                                                      className={cn(
                                                        'mr-2 h-4 w-4',
                                                        permission?.limitacion_territorial?.sucursales?.includes(sucursal)
                                                          ? 'opacity-100'
                                                          : 'opacity-0'
                                                      )}
                                                    />
                                                    {sucursal}
                                                  </CommandItem>
                                                ))}
                                                <CommandItem
                                                  onSelect={() => {
                                                    setIsNewSucursal(accion.id_modulo_accion);
                                                    setNewSucursalInput('');
                                                  }}
                                                >
                                                  Crear nueva sucursal...
                                                </CommandItem>
                                              </CommandGroup>
                                            </Command>
                                          </PopoverContent>
                                        </Popover>
                                        {isNewSucursal === accion.id_modulo_accion && (
                                          <div className="mt-2 flex gap-2">
                                            <Input
                                              placeholder="Ingrese el nuevo nombre de la sucursal"
                                              value={newSucursalInput}
                                              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                                setNewSucursalInput(e.target.value.toUpperCase())
                                              }
                                              onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                                                if (e.key === 'Enter') {
                                                  const newSucursal = newSucursalInput.trim().toUpperCase();
                                                  if (newSucursal && !sucursalesOptions.includes(newSucursal)) {
                                                    setSucursalesOptions([...sucursalesOptions, newSucursal]);
                                                    const currentSucursales =
                                                      permission?.limitacion_territorial?.sucursales || [];
                                                    handleTerritorialChange(
                                                      accion.id_modulo_accion,
                                                      'sucursales',
                                                      [...currentSucursales, newSucursal]
                                                    );
                                                    toast({
                                                      title: 'Sucursal agregada',
                                                      description: `La sucursal "${newSucursal}" se ha agregado localmente.`,
                                                    });
                                                    setIsNewSucursal(null);
                                                    setNewSucursalInput('');
                                                  }
                                                }
                                              }}
                                            />
                                            <Button
                                              variant="outline"
                                              onClick={() => {
                                                setIsNewSucursal(null);
                                                setNewSucursalInput('');
                                              }}
                                            >
                                              Cancelar
                                            </Button>
                                          </div>
                                        )}
                                      </div>

                                      <div className="space-y-3">
                                        <Label>Departamentos</Label>
                                        <div className="flex flex-wrap gap-2 mb-2">
                                          {permission?.limitacion_territorial?.departamentos?.length ? (
                                            permission.limitacion_territorial.departamentos.map((departamento) => (
                                              <Badge
                                                key={departamento}
                                                variant="secondary"
                                                className="flex items-center gap-1"
                                              >
                                                {departamento}
                                                <button
                                                  onClick={() => {
                                                    const currentDepartamentos =
                                                      permission?.limitacion_territorial?.departamentos || [];
                                                    const newDepartamentos = currentDepartamentos.filter(
                                                      (d) => d !== departamento
                                                    );
                                                    handleTerritorialChange(
                                                      accion.id_modulo_accion,
                                                      'departamentos',
                                                      newDepartamentos
                                                    );
                                                  }}
                                                >
                                                  <X className="w-3 h-3" />
                                                </button>
                                              </Badge>
                                            ))
                                          ) : (
                                            <span className="text-sm text-muted-foreground">
                                              Ningún departamento seleccionado
                                            </span>
                                          )}
                                        </div>
                                        <Popover
                                          open={openDepartamentosPopover === accion.id_modulo_accion}
                                          onOpenChange={(open) => {
                                            setOpenDepartamentosPopover(open ? accion.id_modulo_accion : null);
                                          }}
                                        >
                                          <PopoverTrigger asChild>
                                            <Button
                                              variant="outline"
                                              role="combobox"
                                              aria-expanded={openDepartamentosPopover === accion.id_modulo_accion}
                                              className="w-full justify-between"
                                            >
                                              Seleccionar departamentos
                                              <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                          </PopoverTrigger>
                                          <PopoverContent className="w-[200px] p-0">
                                            <Command>
                                              <CommandInput placeholder="Buscar departamento..." />
                                              <CommandEmpty>No se encontraron departamentos. Crea uno nuevo.</CommandEmpty>
                                              <CommandGroup>
                                                {departamentosOptions.map((departamento) => (
                                                  <CommandItem
                                                    key={departamento}
                                                    value={departamento}
                                                    onSelect={() => {
                                                      const currentDepartamentos =
                                                        permission?.limitacion_territorial?.departamentos || [];
                                                      const newDepartamentos = currentDepartamentos.includes(departamento)
                                                        ? currentDepartamentos.filter((d) => d !== departamento)
                                                        : [...currentDepartamentos, departamento];
                                                      handleTerritorialChange(
                                                        accion.id_modulo_accion,
                                                        'departamentos',
                                                        newDepartamentos
                                                      );
                                                    }}
                                                  >
                                                    <Check
                                                      className={cn(
                                                        'mr-2 h-4 w-4',
                                                        permission?.limitacion_territorial?.departamentos?.includes(
                                                          departamento
                                                        )
                                                          ? 'opacity-100'
                                                          : 'opacity-0'
                                                      )}
                                                    />
                                                    {departamento}
                                                  </CommandItem>
                                                ))}
                                                <CommandItem
                                                  onSelect={() => {
                                                    setIsNewDepartamento(accion.id_modulo_accion);
                                                    setNewDepartamentoInput('');
                                                  }}
                                                >
                                                  Crear nuevo departamento...
                                                </CommandItem>
                                              </CommandGroup>
                                            </Command>
                                          </PopoverContent>
                                        </Popover>
                                        {isNewDepartamento === accion.id_modulo_accion && (
                                          <div className="mt-2 flex gap-2">
                                            <Input
                                              placeholder="Ingrese nuevo departamento"
                                              value={newDepartamentoInput}
                                              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                                setNewDepartamentoInput(e.target.value.toUpperCase())
                                              }
                                              onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                                                if (e.key === 'Enter') {
                                                  const newDepartamento = newDepartamentoInput.trim().toUpperCase();
                                                  if (newDepartamento && !departamentosOptions.includes(newDepartamento)) {
                                                    setDepartamentosOptions([...departamentosOptions, newDepartamento]);
                                                    const currentDepartamentos =
                                                      permission?.limitacion_territorial?.departamentos || [];
                                                    handleTerritorialChange(
                                                      accion.id_modulo_accion,
                                                      'departamentos',
                                                      [...currentDepartamentos, newDepartamento]
                                                    );
                                                    toast({
                                                      title: 'Departamento agregado',
                                                      description: `El departamento "${newDepartamento}" se ha agregado localmente.`,
                                                    });
                                                    setIsNewDepartamento(null);
                                                    setNewDepartamentoInput('');
                                                  }
                                                }
                                              }}
                                            />
                                            <Button
                                              variant="outline"
                                              onClick={() => {
                                                setIsNewDepartamento(null);
                                                setNewDepartamentoInput('');
                                              }}
                                            >
                                              Cancelar
                                            </Button>
                                          </div>
                                        )}
                                      </div>

                                      <div className="space-y-3">
                                        <Label>Áreas</Label>
                                        <div className="flex flex-wrap gap-2 mb-2">
                                          {permission?.limitacion_territorial?.areas?.length ? (
                                            permission.limitacion_territorial.areas.map((area) => (
                                              <Badge
                                                key={area}
                                                variant="secondary"
                                                className="flex items-center gap-1"
                                              >
                                                {area}
                                                <button
                                                  onClick={() => {
                                                    const currentAreas =
                                                      permission?.limitacion_territorial?.areas || [];
                                                    const newAreas = currentAreas.filter((a) => a !== area);
                                                    handleTerritorialChange(
                                                      accion.id_modulo_accion,
                                                      'areas',
                                                      newAreas
                                                    );
                                                  }}
                                                >
                                                  <X className="w-3 h-3" />
                                                </button>
                                              </Badge>
                                            ))
                                          ) : (
                                            <span className="text-sm text-muted-foreground">
                                              Ninguna área seleccionada
                                            </span>
                                          )}
                                        </div>
                                        <Popover
                                          open={openAreasPopover === accion.id_modulo_accion}
                                          onOpenChange={(open) => {
                                            setOpenAreasPopover(open ? accion.id_modulo_accion : null);
                                          }}
                                        >
                                          <PopoverTrigger asChild>
                                            <Button
                                              variant="outline"
                                              role="combobox"
                                              aria-expanded={openAreasPopover === accion.id_modulo_accion}
                                              className="w-full justify-between"
                                            >
                                              Seleccionar áreas
                                              <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                          </PopoverTrigger>
                                          <PopoverContent className="w-[200px] p-0">
                                            <Command>
                                              <CommandInput placeholder="Buscar área..." />
                                              <CommandEmpty>No se encontraron áreas. Crea una nueva.</CommandEmpty>
                                              <CommandGroup>
                                                {areasOptions.map((area) => (
                                                  <CommandItem
                                                    key={area}
                                                    value={area}
                                                    onSelect={() => {
                                                      const currentAreas =
                                                        permission?.limitacion_territorial?.areas || [];
                                                      const newAreas = currentAreas.includes(area)
                                                        ? currentAreas.filter((a) => a !== area)
                                                        : [...currentAreas, area];
                                                      handleTerritorialChange(
                                                        accion.id_modulo_accion,
                                                        'areas',
                                                        newAreas
                                                      );
                                                    }}
                                                  >
                                                    <Check
                                                      className={cn(
                                                        'mr-2 h-4 w-4',
                                                        permission?.limitacion_territorial?.areas?.includes(area)
                                                          ? 'opacity-100'
                                                          : 'opacity-0'
                                                      )}
                                                    />
                                                    {area}
                                                  </CommandItem>
                                                ))}
                                                <CommandItem
                                                  onSelect={() => {
                                                    setIsNewArea(accion.id_modulo_accion);
                                                    setNewAreaInput('');
                                                  }}
                                                >
                                                  Crear nueva área...
                                                </CommandItem>
                                              </CommandGroup>
                                            </Command>
                                          </PopoverContent>
                                        </Popover>
                                        {isNewArea === accion.id_modulo_accion && (
                                          <div className="mt-2 flex gap-2">
                                            <Input
                                              placeholder="Ingrese la nueva área"
                                              value={newAreaInput}
                                              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                                setNewAreaInput(e.target.value.toUpperCase())
                                              }
                                              onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                                                if (e.key === 'Enter') {
                                                  const newArea = newAreaInput.trim().toUpperCase();
                                                  if (newArea && !areasOptions.includes(newArea)) {
                                                    setAreasOptions([...areasOptions, newArea]);
                                                    const currentAreas =
                                                      permission?.limitacion_territorial?.areas || [];
                                                    handleTerritorialChange(
                                                      accion.id_modulo_accion,
                                                      'areas',
                                                      [...currentAreas, newArea]
                                                    );
                                                    toast({
                                                      title: 'Área agregada',
                                                      description: `El área "${newArea}" se ha agregado localmente.`,
                                                    });
                                                    setIsNewArea(null);
                                                    setNewAreaInput('');
                                                  }
                                                }
                                              }}
                                            />
                                            <Button
                                              variant="outline"
                                              onClick={() => {
                                                setIsNewArea(null);
                                                setNewAreaInput('');
                                              }}
                                            >
                                              Cancelar
                                            </Button>
                                          </div>
                                        )}
                                      </div>

                                      <div className="space-y-3">
                                        <Label>Restricciones IP</Label>
                                        <div className="flex flex-wrap gap-2 mb-2">
                                          {permission?.limitacion_territorial?.restricciones_ip?.length ? (
                                            permission.limitacion_territorial.restricciones_ip.map((ip) => (
                                              <Badge
                                                key={ip}
                                                variant="secondary"
                                                className="flex items-center gap-1"
                                              >
                                                {ip}
                                                <button
                                                  onClick={() => {
                                                    const currentIps =
                                                      permission?.limitacion_territorial?.restricciones_ip || [];
                                                    const newIps = currentIps.filter((i) => i !== ip);
                                                    handleTerritorialChange(
                                                      accion.id_modulo_accion,
                                                      'restricciones_ip',
                                                      newIps
                                                    );
                                                  }}
                                                >
                                                  <X className="w-3 h-3" />
                                                </button>
                                              </Badge>
                                            ))
                                          ) : (
                                            <span className="text-sm text-muted-foreground">
                                              Ninguna restricción IP seleccionada
                                            </span>
                                          )}
                                        </div>
                                        <div className="space-y-2">
                                          <Input
                                            placeholder="Ingrese la IP"
                                            value={ipInputValue}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                              const value = e.target.value;
                                              setIpInputValue(value);

                                              if (value.trim() === '') {
                                                setIpError(null);
                                              } else if (!isValidIPv4(value)) {
                                                setIpError('Formato de IPv4 inválido. Use: 192.168.1.1');
                                              } else {
                                                setIpError(null);
                                              }
                                            }}
                                            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                                              if (e.key === 'Enter' && ipInputValue.trim() && !ipError) {
                                                const newIp = ipInputValue.trim();
                                                const currentIps = permission?.limitacion_territorial?.restricciones_ip || [];

                                                if (!currentIps.includes(newIp)) {
                                                  const newIps = [...currentIps, newIp];
                                                  handleTerritorialChange(
                                                    accion.id_modulo_accion,
                                                    'restricciones_ip',
                                                    newIps
                                                  );
                                                  setIpInputValue('');
                                                  setIpError(null);
                                                } else {
                                                  setIpError('Esta IP ya está agregada');
                                                }
                                              }
                                            }}
                                            className={ipError ? 'border-red-500' : ''}
                                          />
                                          {ipError && (
                                            <p className="text-sm text-red-600">{ipError}</p>
                                          )}
                                          <p className="text-xs text-muted-foreground">
                                            Presione Enter para agregar una IP válida (formato IPv4: 192.168.1.1)
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

        </div>
      </DialogContent>
    </Dialog>
  );
};