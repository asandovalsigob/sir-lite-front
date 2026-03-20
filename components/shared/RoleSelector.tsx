'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Users, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/components/ui/use-toast';
import { obtenerRolesPermisos, prepararCambioRol } from '@/actions/cambioRoles/cambioRolesActions';
import { RolesPermisosResponse, UsuarioRol } from '@/interfaces/cambioRoles/cambioRolesInterface';

interface RoleSelectorProps {
  mode?: 'standalone' | 'embedded';
  preloadedRolesData?: RolesPermisosResponse | null;
  isPreloading?: boolean;
}

export default function RoleSelector({
  mode = 'standalone',
  preloadedRolesData,
  isPreloading = false
}: RoleSelectorProps) {
  const router = useRouter();
  const { data: session, update } = useSession();
  const { toast } = useToast();

  const [rolesData, setRolesData] = useState<RolesPermisosResponse | null>(null);
  // console.log("🚀 ~ RoleSelector ~ rolesData:", rolesData) // Comentado temporalmente
  const [isLoadingRoles, setIsLoadingRoles] = useState(true); // Iniciar como true para evitar parpadeo
  const [selectedRole, setSelectedRole] = useState<UsuarioRol | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSwitchingRole, setIsSwitchingRole] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Cargar roles del usuario (usar datos pre-cargados si están disponibles)
  useEffect(() => {
    // Si hay datos pre-cargados, usarlos directamente
    if (preloadedRolesData !== undefined) {
      // console.log('🚀 Usando roles pre-cargados:', preloadedRolesData);
      setRolesData(preloadedRolesData);
      setIsLoadingRoles(isPreloading);
      setLoadError(null);
      return;
    }

    // Si no hay datos pre-cargados, cargarlos normalmente
    const cargarRoles = async () => {
      console.log('🔍 Debug RoleSelector:', {
        hasSession: !!session,
        hasUser: !!session?.user,
        hasUserData: !!session?.user?.user_data,
        userId: session?.user?.user_data?.id_usuario,
        hasAccessToken: !!session?.access_token,
        tokenLength: session?.access_token?.length
      });

      if (session?.user?.user_data?.id_usuario && session?.access_token) {
        setIsLoadingRoles(true);
        setLoadError(null);
        try {
          const data = await obtenerRolesPermisos(
            session.user.user_data.id_usuario,
            session.access_token
          );
          console.log('✅ Roles cargados exitosamente:', data);
          setRolesData(data);
          setLoadError(null);
        } catch (error) {
          console.error('❌ Error al cargar roles:', error);

          const errorMessage = error instanceof Error ? error.message : "No se pudieron cargar los roles disponibles";
          setLoadError(errorMessage);

          // Mostrar toast siempre para errores críticos como 431
          const shouldShowToast = mode === 'standalone' ||
            (error instanceof Error && error.message.includes('encabezados'));

          if (shouldShowToast) {
            toast({
              title: "Error al cargar roles",
              description: errorMessage,
              variant: "destructive",
            });
          }
        } finally {
          setIsLoadingRoles(false);
        }
      }
    };

    cargarRoles();
  }, [session, toast, mode, preloadedRolesData, isPreloading]); // Revertido para evitar problemas de dependencias

  // Función para cambiar de rol
  const handleCambiarRol = async (usuarioRol: UsuarioRol) => {
    if (!session?.user) return;

    setIsSwitchingRole(true);

    try {
      // Preparar los datos del nuevo rol (ahora incluye rol_activo y rutas)
      const nuevoRolData = await prepararCambioRol(
        usuarioRol,
        session.user.user_data?.id_usuario || session.user.id_user
      );

      // console.log('🔄 Cambiando a rol:', {
      //   rol_actual: session.user.rol_activo?.nombre,
      //   rol_nuevo: nuevoRolData.rol_activo.nombre,
      //   id_rol_nuevo: nuevoRolData.rol_activo.id_rol,
      //   permisos_count: nuevoRolData.permissions.length,
      //   rutas_count: nuevoRolData.rol_activo.rutas.length
      // });

      // Actualizar la sesión de NextAuth con los datos del nuevo rol
      const result = await update({
        user: {
          rol_activo: nuevoRolData.rol_activo,
          permissions: nuevoRolData.permissions,
        },
      });

      console.log('✅ Sesión actualizada con nuevo rol_activo:', result);

      // Cerrar modal y dropdown
      setIsModalOpen(false);
      setSelectedRole(null);
      setIsDropdownOpen(false);
      // Redireccionar al usuario a la página principal
      router.push('/');

      // Mostrar toast de éxito
      toast({
        title: '¡Rol actualizado!',
        description: `Has cambiado al rol: ${nuevoRolData.rol_activo.nombre}`,
        variant: 'default',
      });

      // Dar tiempo para que la sesión se propague
      await new Promise(resolve => setTimeout(resolve, 300));
      
    } catch (error) {
      console.error('❌ Error al cambiar de rol:', error);
      toast({
        title: 'Error al cambiar de rol',
        description: error instanceof Error ? error.message : 'No se pudo cambiar el rol. Intenta nuevamente.',
        variant: 'destructive',
      });
    } finally {
      setIsSwitchingRole(false);
    }
  };

  if (!session) return null;

  // Mientras está cargando, no mostrar nada para evitar parpadeo
  if (isLoadingRoles) {
    return null;
  }

  // No mostrar el selector si el usuario solo tiene 1 rol o menos
  if (!rolesData || rolesData.totalRoles <= 1) {
    return null;
  }

  // Renderizar contenido de roles (reutilizable)
  // Normalizar objeto de rol: algunos endpoints devuelven `rol`, otros `roles`
  type RolShape = {
    id_rol?: string;
    codigo?: string;
    nombre?: string;
    descripcion?: string;
    categoria?: string;
    nivel?: string;
    departamento?: string | null;
    prioridad_orden?: number;
    es_rol_principal?: boolean;
    puede_ser_por_defecto?: boolean;
    requiere_aprobacion?: boolean;
    limites_generales?: unknown;
    activo?: boolean;
    fecha_creacion?: string;
    permisos?: unknown[];
    [key: string]: unknown;
  };

  const getRol = (usuarioRol?: UsuarioRol | null): RolShape | null => {
    if (!usuarioRol) return null;
    const maybe = usuarioRol as unknown as { rol?: RolShape; roles?: RolShape };
    return maybe.rol ?? maybe.roles ?? null;
  };
  const renderRolesContent = () => {
    // console.log('🎨 Renderizando roles:', { isLoadingRoles, hasRolesData: !!rolesData, rolesCount: rolesData?.roles?.length, hasError: !!loadError }); // Comentado para evitar spam

    return (
      <>
        <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground border-b">
          Cambiar rol activo
        </div>
        {isLoadingRoles ? (
          <DropdownMenuItem disabled className="justify-center py-3">
            <div className="flex items-center gap-2">
              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-foreground"></div>
              <span className="text-xs">Cargando...</span>
            </div>
          </DropdownMenuItem>
        ) : loadError ? (
          <div className="px-3 py-4">
            <div className="text-xs text-destructive text-center space-y-2">
              <p className="font-medium">⚠️ Error al cargar roles</p>
              <p className="text-[10px] text-muted-foreground">{loadError}</p>
            </div>
          </div>
        ) : rolesData && rolesData.roles && rolesData.roles.length > 0 ? (
          <>
            {rolesData.roles.map((usuarioRol) => {
              const isActive = session.user?.rol_activo?.id_rol === usuarioRol.id_rol;
              const rol = getRol(usuarioRol);
              return (
                <DropdownMenuItem
                  key={usuarioRol.id_usuario_rol}
                  className={`cursor-pointer py-2 ${isActive ? 'bg-primary/10 border-l-2 border-primary' : ''}`}
                  onSelect={(e) => {
                    if (!isActive) {
                      e.preventDefault(); // Prevenir el cierre del dropdown
                      setSelectedRole(usuarioRol);
                      setIsModalOpen(true);
                    }
                  }}
                >
                  <div className="flex flex-col justify-between w-full">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-primary animate-pulse' : 'bg-muted'}`} />
                      <span className={`text-sm ${isActive ? 'font-semibold' : ''}`}>
                        {rol?.nombre ?? 'Rol sin nombre'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 ml-4">
                      {isActive && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-500/10 text-green-600 dark:text-green-400">
                          Activo
                        </span>
                      )}
                      {usuarioRol.es_rol_principal && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                          Principal
                        </span>
                      )}
                    </div>
                  </div>
                </DropdownMenuItem>
              );
            })}
            <DropdownMenuSeparator />
            <div className="px-2 py-1 text-[10px] text-muted-foreground text-center">
              {rolesData.totalRoles} {rolesData.totalRoles === 1 ? 'rol' : 'roles'} disponible{rolesData.totalRoles !== 1 ? 's' : ''}
            </div>
          </>
        ) : (
          <DropdownMenuItem disabled className="justify-center py-3">
            <span className="text-xs text-muted-foreground">Sin roles disponibles</span>
          </DropdownMenuItem>
        )}
      </>
    );
  };

  // Modo standalone: Dropdown independiente
  if (mode === 'standalone') {
    return (
      <>
        <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex items-center gap-1.5 h-auto px-2 py-1.5 hover:bg-white/10 transition-colors"
            >
              <Users size={14} />
              <span className="hidden md:inline text-xs font-medium">
                {session?.user?.rol_activo?.nombre || 'Roles'}
              </span>
              <ChevronDown className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-52"
            style={{
              backgroundColor: 'var(--card)',
              color: 'var(--card-foreground)',
              borderColor: 'var(--border)',
            }}
          >
            {renderRolesContent()}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Modal de confirmación de cambio de rol */}
        <AlertDialog
          open={isModalOpen}
          onOpenChange={(open) => {
            setIsModalOpen(open);
            if (!open) {
              setSelectedRole(null);
              setIsDropdownOpen(false);
            }
          }}
        >
          <AlertDialogContent
            style={{
              backgroundColor: 'var(--card)',
              color: 'var(--card-foreground)',
              borderColor: 'var(--border)',
            }}
          >
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Confirmar cambio de rol
              </AlertDialogTitle>
              <AlertDialogDescription>
                ¿Estás seguro que deseas cambiar al siguiente rol?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="pt-2">
              {selectedRole && (
                <div className="space-y-3">
                  <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-base text-foreground">
                        {getRol(selectedRole)?.nombre || 'Rol sin nombre'}
                      </h4>
                      {selectedRole.es_rol_principal && (
                        <span className="text-[10px] px-2 py-1 rounded bg-primary/20 text-primary font-medium">
                          Principal
                        </span>
                      )}
                    </div>

                    {getRol(selectedRole)?.descripcion && (
                      <p className="text-sm text-muted-foreground">
                        {getRol(selectedRole)?.descripcion}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                      {getRol(selectedRole)?.categoria && (
                        <div>
                          <span className="text-muted-foreground">Categoría:</span>
                          <p className="font-medium text-foreground">{getRol(selectedRole)?.categoria}</p>
                        </div>
                      )}
                      {getRol(selectedRole)?.nivel && (
                        <div>
                          <span className="text-muted-foreground">Nivel:</span>
                          <p className="font-medium text-foreground">{getRol(selectedRole)?.nivel}</p>
                        </div>
                      )}
                      {getRol(selectedRole)?.departamento && (
                        <div>
                          <span className="text-muted-foreground">Departamento:</span>
                          <p className="font-medium text-foreground">{getRol(selectedRole)?.departamento}</p>
                        </div>
                      )}
                      {getRol(selectedRole)?.codigo && (
                        <div>
                          <span className="text-muted-foreground">Código:</span>
                          <p className="font-medium text-foreground font-mono">{getRol(selectedRole)?.codigo}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground italic">
                    Al cambiar de rol, tus permisos y accesos se actualizarán según este nuevo rol.
                  </p>
                </div>
              )}
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel
                onClick={() => {
                  setSelectedRole(null);
                  setIsModalOpen(false);
                  setIsDropdownOpen(false);
                }}
                disabled={isSwitchingRole}
              >
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (selectedRole) {
                    handleCambiarRol(selectedRole);
                  }
                }}
                disabled={isSwitchingRole}
                className="bg-primary hover:bg-primary/90"
              >
                {isSwitchingRole ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Cambiando...
                  </>
                ) : (
                  'Confirmar cambio'
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog >
      </>
    );
  }

  // Modo embedded: Solo los items del menú para usar dentro de otro dropdown
  return (
    <>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger className="flex items-center cursor-pointer">
          <Users size={16} className="mr-2" />
          Cambiar Rol
        </DropdownMenuSubTrigger>
        <DropdownMenuPortal>
          <DropdownMenuSubContent className="w-52">
            {renderRolesContent()}
          </DropdownMenuSubContent>
        </DropdownMenuPortal>
      </DropdownMenuSub>

      {/* Modal de confirmación de cambio de rol */}
      <AlertDialog
        open={isModalOpen}
        onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) {
            setSelectedRole(null);
          }
        }}
      >
        <AlertDialogContent
          style={{
            backgroundColor: 'var(--card)',
            color: 'var(--card-foreground)',
            borderColor: 'var(--border)',
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Confirmar cambio de rol
            </AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro que deseas cambiar al siguiente rol?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="pt-2">
            {selectedRole && (
              <div className="space-y-3">
                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-base text-foreground">
                      {getRol(selectedRole)?.nombre || 'Rol sin nombre'}
                    </h4>
                    {selectedRole.es_rol_principal && (
                      <span className="text-[10px] px-2 py-1 rounded bg-primary/20 text-primary font-medium">
                        Principal
                      </span>
                    )}
                  </div>

                  {getRol(selectedRole)?.descripcion && (
                    <p className="text-sm text-muted-foreground">
                      {getRol(selectedRole)?.descripcion}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                    {getRol(selectedRole)?.categoria && (
                      <div>
                        <span className="text-muted-foreground">Categoría:</span>
                        <p className="font-medium text-foreground">{getRol(selectedRole)?.categoria}</p>
                      </div>
                    )}
                    {getRol(selectedRole)?.nivel && (
                      <div>
                        <span className="text-muted-foreground">Nivel:</span>
                        <p className="font-medium text-foreground">{getRol(selectedRole)?.nivel}</p>
                      </div>
                    )}
                    {getRol(selectedRole)?.departamento && (
                      <div>
                        <span className="text-muted-foreground">Departamento:</span>
                        <p className="font-medium text-foreground">{getRol(selectedRole)?.departamento}</p>
                      </div>
                    )}
                    {getRol(selectedRole)?.codigo && (
                      <div>
                        <span className="text-muted-foreground">Código:</span>
                        <p className="font-medium text-foreground font-mono">{getRol(selectedRole)?.codigo}</p>
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-xs text-muted-foreground italic">
                  Al cambiar de rol, tus permisos y accesos se actualizarán según este nuevo rol.
                </p>
              </div>
            )}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setSelectedRole(null);
                setIsModalOpen(false);
              }}
              disabled={isSwitchingRole}
            >
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (selectedRole) {
                  handleCambiarRol(selectedRole);
                }
              }}
              disabled={isSwitchingRole}
              className="bg-primary hover:bg-primary/90"
            >
              {isSwitchingRole ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Cambiando...
                </>
              ) : (
                'Confirmar cambio'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog >
    </>
  );
}
