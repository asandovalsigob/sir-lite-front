'use client';

import { ThemeProviderWrapper } from '@/components/providers/ThemeProviderWrapper';
import { useTheme } from '@/contexts/ThemeContext';
import {
  Banknote,
  BoltIcon,
  Building,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock4,
  DollarSign,
  FileOutput,
  Gavel,
  Home,
  List,
  Menu,
  Newspaper,
  Palette,
  Scale,
  Settings,
  Shield,
  ShieldUser,
  Siren,
  Ticket,
  TicketPlus,
  Users,
  X
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href: string;
  subItems?: MenuItem[];
  requiredPermission?: string;
}

function SidebarContent() {
  const [isOpen, setIsOpen] = useState(true);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [submenuPosition, setSubmenuPosition] = useState({ top: 0, left: 0 });
  const pathname = usePathname();
  const submenuRef = useRef<HTMLDivElement>(null);
  const { currentPalette } = useTheme();

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setIsOpen(false);
      }
    };

    if (typeof window !== 'undefined') {
      checkMobile();
      window.addEventListener('resize', checkMobile);

      return () => {
        window.removeEventListener('resize', checkMobile);
      };
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setActiveSubmenu(null);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (submenuRef.current && !submenuRef.current.contains(event.target as Node)) {
        setActiveSubmenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const menuItems: MenuItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <Home size={20} />,
      href: '/',
      requiredPermission: 'dashboard.access'
    },
    {
      id: 'administracion',
      label: 'Administración',
      icon: <Settings size={20} />,
      href: '/administracion',
      requiredPermission: 'administracion.access',
      subItems: [
        {
          id: 'roles',
          label: 'Roles',
          icon: <Shield size={16} />,
          href: '/administracion/roles',
          requiredPermission: 'roles.manage'
        },
        {
          id: 'usuarios',
          label: 'Usuarios',
          icon: <Users size={16} />,
          href: '/administracion/usuarios',
          requiredPermission: 'users.manage'
        },
        {
          id: 'empresas',
          label: 'Entidades',
          icon: <Building size={16} />,
          href: '/administracion/empresas',
          requiredPermission: 'empresas.view'
        },
        {
          id: 'acciones',
          label: 'Acciones',
          icon: <BoltIcon size={16} />,
          href: '/administracion/acciones',
          requiredPermission: 'acciones.view'
        },
        {
          id: 'modulos',
          label: 'Módulos',
          icon: <BoltIcon size={16} />,
          href: '/administracion/modulos',
          requiredPermission: 'acciones.view'
        },
        {
          id: 'horarios',
          label: 'Horarios',
          icon: <Clock4 size={16} />,
          href: '/administracion/horarios',
          requiredPermission: 'horarios.view'
        },
        {
          id: 'apariencia',
          label: 'Apariencia',
          icon: <Palette size={16} />,
          href: '/administracion/apariencia',
          requiredPermission: 'settings.manage'
        }
      ]
    },
    {
      id: 'infracciones',
      label: 'Infracciones',
      icon: <Ticket size={20} />,
      href: '/infracciones',
      requiredPermission: 'infracciones.access',
      subItems: [
        {
          id: 'nueva-infraccion',
          label: 'Captura',
          icon: <TicketPlus size={16} />,
          href: '/infracciones/captura',
          requiredPermission: 'infracciones.create'
        },
        {
          id: 'tipos-infraccion',
          label: 'Tipos de Infracción',
          icon: <ClipboardList size={16} />,
          href: '/infracciones/tipos-infraccion',
          requiredPermission: 'tipos-infraccion.view'
        },

        {
          id: 'canales-registro',
          label: 'Canales de Registro',
          icon: <List size={16} />,
          href: '/infracciones/canales-registro',
          requiredPermission: 'canales-registro.view'
        },
        {
          id: 'retiros',
          label: 'Retiros',
          icon: <FileOutput size={16} />,
          href: '/infracciones/retiros',
          requiredPermission: 'retiros.view'
        },
        {
          id: 'objetos-retiros',
          label: 'Objetos de Retiro',
          icon: <FileOutput size={16} />,
          href: '/infracciones/objetos-retiro',
          requiredPermission: 'objetos-retiros.view'
        },
        {
          id: 'oficiales',
          label: 'Oficiales',
          icon: <ShieldUser size={16} />,
          href: '/infracciones/oficiales',
          requiredPermission: 'oficiales.view'
        },
        {
          id: 'patrullas',
          label: 'Patrullas',
          icon: <Siren size={16} />,
          href: '/infracciones/patrullas',
          requiredPermission: 'patrullas.view'
        },
        {
          id: 'fundamentosLegales',
          label: 'Fundamentos Legales',
          icon: <Gavel size={16} />,
          href: '/infracciones/fundamentosLegales',
          requiredPermission: 'fundamentosLegales.view'
        }
      ]
    },
    {
      id: 'ley-ingresos',
      label: 'Ley de Ingresos',
      icon: <Scale size={20} />,
      href: '/ley-ingresos',
      requiredPermission: 'ley-ingresos.access',
      subItems: [
        {
          id: 'conceptos-adeudo',
          label: 'Conceptos de Adeudo',
          icon: <Banknote size={16} />,
          href: '/ley-ingresos/conceptos-adeudo',
          requiredPermission: 'conceptos-adeudo.view'
        },
        {
          id: 'ley-ingresos',
          label: 'Captura LI',
          icon: <Scale size={16} />,
          href: '/ley-ingresos/leyIngresos',
          requiredPermission: 'ley-ingresos.view'
        },
        {
          id: 'articulos-ley-ingresos',
          label: 'Artículos de Ley de Ingresos',
          icon: <Newspaper size={16} />,
          href: '/ley-ingresos/leyIngresos/articulos',
          requiredPermission: 'articulos-ley-ingresos.view'
        },
        {
          id: 'valorUma',
          label: 'Valor UMA',
          icon: <DollarSign size={16} />,
          href: '/ley-ingresos/valorUma',
          requiredPermission: 'valorUma.view'
        },
      ]
    }
  ];

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleIconClick = (item: MenuItem, event: React.MouseEvent) => {
    if (item.subItems) {
      if (!isOpen) {
        const rect = event.currentTarget.getBoundingClientRect();
        setSubmenuPosition({
          top: rect.top,
          left: rect.right + 8
        });
        setActiveSubmenu(activeSubmenu === item.id ? null : item.id);
      } else {
        setActiveSubmenu(activeSubmenu === item.id ? null : item.id);
      }
    } else {
      closeMobileSidebar();
    }
  };

  const closeMobileSidebar = () => {
    if (isMobile) {
      setIsOpen(false);
      setActiveSubmenu(null);
    }
  };

  const closeSubmenu = () => {
    setActiveSubmenu(null);
  };

  const getSidebarStyle = () => {
    if (currentPalette.id === 'original') {
      return {
        background: 'linear-gradient(to bottom, var(--primary), var(--secondary))',
        color: 'var(--sidebar-foreground)'
      };
    }

    return {
      backgroundColor: currentPalette.colors.sidebar,
      color: currentPalette.colors.sidebarForeground
    };
  };

  const sidebarStyle = getSidebarStyle();

  const baseClass = "h-full transition-all duration-300 flex flex-col";
  const mobileClass = isOpen
    ? "fixed inset-0 left-0 w-64 transform translate-x-0 z-50"
    : "fixed inset-y-0 left-0 w-64 transform -translate-x-full z-40";
  const desktopClass = isOpen ? "relative w-64 z-40" : "relative w-13 z-40";
  const containerClass = `${baseClass} ${isMobile ? mobileClass : desktopClass}`;

  return (
    <>
      {isMobile && !isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed top-4 left-4 z-50 p-2 rounded-md shadow-md transition-colors cursor-pointer"
          style={{
            color: currentPalette.colors.accent,
            backgroundColor: 'transparent',
          }}
          aria-label="Abrir menú"
        >
          <Menu size={24} />
        </button>
      )}
      {isMobile && isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={closeMobileSidebar}
          />
          <div className={containerClass} style={sidebarStyle}>
          </div>
        </>
      )}

      <div className={containerClass} style={sidebarStyle}>
        <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
          <div className="flex items-center justify-center w-full">
            {isOpen ? (
              <div className="flex-shrink-0 flex items-center">
                <Image
                  src="/migob8.png"
                  alt="SIR-LITE Logo"
                  width={140}
                  height={40}
                  className="h-10 w-auto object-contain"
                />
              </div>
            ) : (
              <div className="flex-shrink-0 flex items-center justify-center w-10 h-10">
                <Image
                  src="/migob9.png"
                  alt="SIR-LITE Icon"
                  width={40}
                  height={40}
                  className="w-10 h-10 object-contain"
                />
              </div>
            )}
          </div>

          {isMobile && isOpen && (
            <button
              onClick={closeMobileSidebar}
              className="absolute top-3 right-3 cursor-pointer z-50"
              aria-label="Cerrar menú"
              style={{ color: currentPalette.colors.accent }}
            >
              <X size={24} />
            </button>
          )}
        </div>

        {!isMobile && (
          <button
            onClick={toggleSidebar}
            className="absolute -right-3 top-20 rounded-full p-1 shadow-md transition-colors cursor-pointer z-50"
            style={
              currentPalette.id === 'original'
                ? {
                  backgroundColor: '#FFFFFF',
                  color: '#2d2b27',
                  border: '2px solid #FFFFFF'
                }
                : {
                  backgroundColor: 'var(--sidebar-foreground)',
                  color: 'var(--sidebar)',
                  border: '2px solid var(--sidebar)'
                }
            }
            aria-label={isOpen ? 'Cerrar barra lateral' : 'Abrir barra lateral'}
          >
            {isOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
        )}

        <nav className="flex-1 mt-4 overflow-hidden">
          <div className="h-full overflow-y-auto sidebar-nav-inner">
            <ul className="space-y-1 px-2">
              {menuItems.map((item) => (
                <li key={item.id}>
                  {item.subItems ? (
                    <>
                      <button
                        onClick={(e) => handleIconClick(item, e)}
                        className={`w-full flex items-center p-2 rounded-lg transition-colors cursor-pointer ${pathname.startsWith(item.href)
                          ? 'bg-white/20'
                          : 'hover:bg-white/10'
                          }`}
                      >
                        <span className="flex-shrink-0">{item.icon}</span>
                        {isOpen && (
                          <>
                            <span className="ml-3 flex-1 text-left">{item.label}</span>
                            <ChevronRight
                              size={16}
                              className={`transition-transform ${activeSubmenu === item.id ? 'rotate-90' : ''}`}
                            />
                          </>
                        )}
                      </button>

                      {isOpen && activeSubmenu === item.id && (
                        <ul className="ml-4 mt-1 space-y-1 pl-7 border-l" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                          {item.subItems.map((subItem) => (
                            <li key={subItem.id}>
                              <Link
                                href={subItem.href}
                                className={`flex items-center p-2 rounded-lg transition-colors cursor-pointer ${pathname === subItem.href
                                  ? 'bg-white/15'
                                  : 'hover:bg-white/5'
                                  }`}
                                onClick={closeMobileSidebar}
                              >
                                <span className="flex-shrink-0">{subItem.icon}</span>
                                <span className="ml-3">{subItem.label}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={closeMobileSidebar}
                      className={`flex items-center p-2 rounded-lg transition-colors cursor-pointer ${pathname === item.href
                        ? 'bg-white/20'
                        : 'hover:bg-white/10'
                        }`}
                    >
                      <span className="flex-shrink-0">{item.icon}</span>
                      {isOpen && <span className="ml-3">{item.label}</span>}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      {!isMobile && !isOpen && activeSubmenu && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={closeSubmenu}
          />

          <div
            ref={submenuRef}
            className="fixed rounded-lg shadow-xl border z-40 py-2 min-w-[200px]"
            style={{
              top: submenuPosition.top,
              left: submenuPosition.left,
              background: currentPalette.id === 'original'
                ? 'linear-gradient(to bottom, var(--primary), var(--secondary))'
                : currentPalette.colors.sidebar,
              color: currentPalette.colors.sidebarForeground,
              borderColor: 'rgba(255, 255, 255, 0.1)'
            }}
          >
            <div className="px-3 py-2 border-b" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
              <h3 className="text-sm font-semibold">
                {menuItems.find(item => item.id === activeSubmenu)?.label}
              </h3>
            </div>
            <nav>
              <ul>
                {menuItems.find(item => item.id === activeSubmenu)?.subItems?.map((subItem) => (
                  <li key={subItem.id}>
                    <Link
                      href={subItem.href}
                      className="flex items-center px-4 py-2 text-sm hover:bg-white/10 transition-colors cursor-pointer"
                      onClick={closeSubmenu}
                    >
                      <span className="flex-shrink-0 mr-3">{subItem.icon}</span>
                      <span>{subItem.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </>
      )}
    </>
  );
}

export default function Sidebar() {
  return (
    <ThemeProviderWrapper>
      <SidebarContent />
    </ThemeProviderWrapper>
  );
}