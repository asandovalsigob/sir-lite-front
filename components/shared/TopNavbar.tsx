'use client';

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Search,
  Clock4,
  User,
  LogOut,
  // UserCog,
  // ImageIcon,
  ChevronDown,
  X,
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import { logout } from '@/actions/logout';
import { useTheme } from '@/contexts/ThemeContext';
import { obtenerRolesPermisos } from '@/actions/cambioRoles/cambioRolesActions';
import { RolesPermisosResponse } from '@/interfaces/cambioRoles/cambioRolesInterface';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import RoleSelector from '@/components/shared/RoleSelector';
import { includesIgnoreAccents } from '@/lib/utils';

interface ProfileMenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  action?: () => void;
}

interface Route {
  id: string;
  label: string;
  href: string;
  roles?: string[];
}

const ROUTES: Route[] = [
  { id: 'acciones', label: 'Acciones', href: '/administracion/acciones', roles: ['admin', 'Super Administrador'] },
  { id: 'roles', label: 'roles', href: '/administracion/roles', roles: ['admin', 'Super Administrador'] },
  { id: 'apariencia', label: 'apariencia', href: '/administracion/apariencia', roles: ['admin', 'Super Administrador'] },
  { id: 'horarios', label: 'Horarios', href: '/administracion/horarios', roles: ['admin', 'Super Administrador'] },
  { id: 'usuarios', label: 'Usuarios', href: '/administracion/usuarios', roles: ['admin', 'Super Administrador'] },
  { id: 'perfil', label: 'Mi Perfil', href: '/perfil', roles: ['admin', 'user', 'Super Administrador'] },
];

export default function TopNavbar() {
  const { data: session, status } = useSession();
  // console.log("🚀 ~ TopNavbar ~ session:", session)
  const { currentPalette } = useTheme();
  const router = useRouter();
  const [time, setTime] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Pre-cargar roles del usuario
  const [rolesData, setRolesData] = useState<RolesPermisosResponse | null>(null);
  const [isLoadingRoles, setIsLoadingRoles] = useState(true);

  // Helper para obtener el nombre del rol
  const getRoleName = useCallback((): string => {
    // Si tenemos rol_activo en la sesión, usarlo directamente
    if (session?.user?.rol_activo?.nombre) {
      return session.user.rol_activo.nombre;
    }

    // Último fallback al primer rol disponible
    if (session?.user?.roles?.[0]) {
      return session.user.roles[0].nombre || 'Rol sin nombre';
    }

    // Fallback final
    return 'Iniciar Sesión';
  }, [session]);

  const filteredRoutes = useMemo<Route[]>(() => {
    if (!searchQuery.trim()) {
      return [];
    }

    const userRoleName = getRoleName(); // Usar getRoleName() para obtener el rol actual

    return ROUTES.filter((route) => {
      const matchesQuery = includesIgnoreAccents(route.label, searchQuery);

      if (!route.roles) {
        return matchesQuery;
      }

      if (!userRoleName || userRoleName === 'Iniciar Sesión' || userRoleName === 'Rol sin nombre') {
        return false;
      }

      const hasAccess = route.roles.includes(userRoleName);

      return matchesQuery && hasAccess;
    });
  }, [searchQuery, getRoleName]); // Dependencias simplificadas

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && filteredRoutes.length > 0) {
      router.push(filteredRoutes[0].href);
      setSearchQuery('');
      setIsSearchFocused(false);
      setIsSearchOpen(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleRouteSelect = (href: string) => {
    router.push(href);
    setSearchQuery('');
    setIsSearchFocused(false);
    setIsSearchOpen(false);
  };

  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen);
    if (!isSearchOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    } else {
      setSearchQuery('');
      setIsSearchFocused(false);
    }
  };

  // Pre-cargar roles del usuario al montar el componente
  useEffect(() => {
    const cargarRoles = async () => {
      if (session?.user?.user_data?.id_usuario && session?.access_token) {
        setIsLoadingRoles(true);
        try {
          const data = await obtenerRolesPermisos(
            session.user.user_data.id_usuario,
            session.access_token
          );
          setRolesData(data);
        } catch (error) {
          console.error('Error al pre-cargar roles:', error);
          setRolesData(null);
        } finally {
          setIsLoadingRoles(false);
        }
      } else {
        setIsLoadingRoles(false);
      }
    };

    cargarRoles();
  }, [session?.user?.user_data?.id_usuario, session?.access_token, session?.user?.rol_activo?.id_rol]);

  useEffect(() => {
    const updateTime = () => {
      setTime(new Date().toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const profileMenuItems: ProfileMenuItem[] = [
    // {
    //   id: 'perfil',
    //   label: 'Mi Perfil',
    //   icon: <User size={16} className="mr-2" />,
    //   href: '',
    // },
    // {
    //   id: 'modificar-datos',
    //   label: 'Modificar Datos',
    //   icon: <UserCog size={16} className="mr-2" />,
    //   href: '',
    // },
    // {
    //   id: 'cambiar-avatar',
    //   label: 'Cambiar Avatar',
    //   icon: <ImageIcon size={16} className="mr-2" />,
    //   href: '',
    // },
    {
      id: 'cerrar-sesion',
      label: 'Cerrar Sesión',
      icon: <LogOut size={16} className="mr-2" />,
      action: async () => {
        await logout();
      },
    },
  ];

  if (status === 'loading') {
    return (
      <header
        className="h-10 flex items-center justify-center"
        style={{
          backgroundColor: 'var(--header)',
          color: 'var(--header-foreground)',
        }}
      >
        <div className="animate-pulse rounded-full h-8 w-8 border-b-2 border-header-foreground"></div>
      </header>
    );
  }

  const headerStyle = currentPalette.id === 'original'
    ? { background: 'linear-gradient(to right, var(--primary), var(--secondary))' }
    : { backgroundColor: 'var(--header)' };

  return (
    <header
      className="sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 md:px-6 lg:px-8 h-10 shadow-sm"
      style={{
        ...headerStyle,
        color: 'var(--header-foreground)',
      }}
    >

      <div className="flex-1"></div>

      <div className="flex items-center gap-4 sm:gap-6">

        <div className="md:hidden relative" ref={searchRef}>
          {!isSearchOpen ? (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 hover:bg-white/10 transition-colors"
              onClick={toggleSearch}
            >
              <Search className="h-4 w-4" />
            </Button>
          ) : (
            <div className="absolute right-0 top-0 bg-white border border-gray-300 rounded-md shadow-lg z-30">
              <div className="flex items-center px-2 py-1">
                <Search className="h-4 w-4 text-gray-500 mr-2" />
                <Input
                  ref={searchInputRef}
                  className="w-48 bg-transparent border-0 text-gray-800 placeholder:text-gray-500 h-8 text-sm focus-visible:ring-0 focus-visible:ring-offset-0"
                  placeholder="Buscar..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onKeyDown={handleKeyDown}
                  onFocus={() => setIsSearchFocused(true)}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 ml-1 hover:bg-transparent"
                  onClick={toggleSearch}
                >
                  <X className="h-3 w-3 text-gray-500" />
                </Button>
              </div>

              {isSearchFocused && searchQuery && (
                <div className="border-t border-gray-200 max-h-60 overflow-y-auto">
                  {filteredRoutes.length > 0 ? (
                    filteredRoutes.map((route) => (
                      <div
                        key={route.id}
                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer transition-colors text-sm text-gray-800"
                        onClick={() => handleRouteSelect(route.href)}
                      >
                        {route.label}
                      </div>
                    ))
                  ) : searchQuery.trim() ? (
                    <div className="px-3 py-2 text-gray-500 text-sm">
                      {!session ? 'Inicia sesión para ver más opciones' : `No se encontraron resultados para "${searchQuery}"`}
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="hidden md:block relative w-48" ref={searchRef}>
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-300" />
          <Input
            className="pl-8 bg-transparent text-white placeholder:text-gray-300 border-gray-300 h-8 text-sm"
            placeholder="Buscar..."
            value={searchQuery}
            onChange={handleSearchChange}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsSearchFocused(true)}
          />

          {isSearchFocused && searchQuery && (
            <div
              className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg z-30 max-h-60 overflow-y-auto"
            >
              {filteredRoutes.length > 0 ? (
                filteredRoutes.map((route) => (
                  <div
                    key={route.id}
                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer transition-colors text-sm text-gray-800"
                    onClick={() => handleRouteSelect(route.href)}
                  >
                    {route.label}
                  </div>
                ))
              ) : searchQuery.trim() ? (
                <div className="px-3 py-2 text-gray-500 text-sm">
                  {!session ? 'Inicia sesión para ver más opciones' : `No se encontraron resultados para "${searchQuery}"`}
                </div>
              ) : null}
            </div>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex items-center gap-2 h-auto p-1 hover:bg-white/10 transition-colors"
            >
              {session?.user?.image ? (
                <Image
                  src={session.user.image}
                  alt="Avatar"
                  width={28}
                  height={28}
                  className="rounded-full object-cover"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                  <User size={16} />
                </div>
              )}
              <span className="hidden md:inline text-sm font-medium">
                {getRoleName()}
              </span>
              <ChevronDown className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-48"
            style={{
              backgroundColor: 'var(--card)',
              color: 'var(--card-foreground)',
              borderColor: 'var(--border)',
            }}
          >
            {session ? (
              <>
                <DropdownMenuLabel className="flex flex-col">
                  <span>{session.user?.name || 'Usuario'}</span>
                  <span className="text-xs text-muted-foreground">
                    {getRoleName()}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {/* Selector de Roles Integrado */}
                <RoleSelector
                  mode="embedded"
                  preloadedRolesData={rolesData}
                  isPreloading={isLoadingRoles}
                />
                {/* Fin del selector de roles */}
                {profileMenuItems.map((item) => (
                  item.href ? (
                    <DropdownMenuItem key={item.id} asChild>
                      <Link href={item.href}>
                        {item.icon}
                        {item.label}
                      </Link>
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem key={item.id} onClick={item.action}>
                      {item.icon}
                      {item.label}
                    </DropdownMenuItem>
                  )
                ))}
              </>
            ) : (
              <DropdownMenuItem asChild>
                <Link href="/auth/login">
                  <User size={16} className="mr-2" />
                  Iniciar Sesión
                </Link>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex items-center gap-2 min-w-[85px] justify-end">
          <Clock4 className="h-4 w-4 flex-shrink-0" />
          <span className="text-sm font-medium font-mono tabular-nums">
            {time}
          </span>
        </div>
      </div>
    </header>
  );
}