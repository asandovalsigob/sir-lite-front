'use client';

import { ThemeProviderWrapper } from '@/components/providers/ThemeProviderWrapper';
import { useTheme } from '@/contexts/ThemeContext';
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useSidebarRoutes } from '@/hooks/useSidebarRoutes';
import * as LucideIcons from 'lucide-react';
import { LiaFileInvoiceDollarSolid } from 'react-icons/lia';
import { motion, AnimatePresence } from 'motion/react';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href: string;
  subItems?: MenuItem[];
  isSubcategory?: boolean;
  requiredPermission?: string;
}

function SidebarContent() {
  const [isOpen, setIsOpen] = useState(true);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);
  const [activeSubcategory, setActiveSubcategory] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [submenuPosition, setSubmenuPosition] = useState({ top: 0, left: 0 });
  const pathname = usePathname();
  const submenuRef = useRef<HTMLDivElement>(null);
  const { currentPalette } = useTheme();

  // Obtener rutas dinámicas del rol activo
  const { routes: dynamicRoutes } = useSidebarRoutes();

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
      setActiveSubcategory(null);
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

  const DynamicIcon = ({ iconName, ...props }: { iconName: string;[key: string]: unknown }) => {
    // Tu approach original que funciona ✅
    // @ts-expect-error - Acceso dinámico a iconos de Lucide
    const Icon = LucideIcons[iconName];

    if (!Icon) {
      const DefaultIcon = LucideIcons.List;
      return <DefaultIcon {...props} />;
    }

    return <Icon {...props} />;
  };

  /**
   * Normaliza un string removiendo acentos
   */
  const normalizeText = (text: string): string => {
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  };



  /**
   * Convierte rutas dinámicas a estructura MenuItem
   * Usa DynamicIcon directamente - Sin cache, sin async, simple ✅
   * Ahora soporta categorías > subcategorías > rutas
   * Soporta iconos personalizados (React components) para categorías
   */
  const convertDynamicRoutesToMenuItems = (): MenuItem[] => {
    return dynamicRoutes.map((categoria) => {
      // Mapear iconos de categorías basado en el nombre/label
      // Retorna string (nombre de icono Lucide) o React.ReactNode (componente personalizado)
      const getCategoryIcon = (categoryName: string): string | React.ReactNode => {
        const name = normalizeText(categoryName);
        // Iconos personalizados (React components)
        if (name.includes('infracciones') || name.includes('infraccion')) {
          return <LiaFileInvoiceDollarSolid size={20} />;
        }
        // Iconos de Lucide (strings)
        if (name.includes('administr')) return 'Settings';
        if (name.includes('ley') && name.includes('ingreso')) return 'Scale';
        if (name.includes('legal')) return 'Scale';
        if (name.includes('financ')) return 'DollarSign';
        return 'Folder'; // Icono por defecto para categorías
      };

      const categoryIcon = categoria.icono || getCategoryIcon(categoria.label);
      // Si categoryIcon es un string, usar DynamicIcon; si es un componente, usarlo directamente
      const categoryIconElement = typeof categoryIcon === 'string'
        ? <DynamicIcon iconName={categoryIcon} size={20} />
        : categoryIcon;

      return {
        id: categoria.id,
        label: categoria.label,
        icon: categoryIconElement,
        href: '#',
        subItems: categoria.subItems?.map((subItem) => {
          // Si la subcategoría tiene subItems, es un nivel de subcategoría
          if (subItem.subItems && subItem.subItems.length > 0) {
            const subcategoryIconName = subItem.icono || 'Folder';
            return {
              id: subItem.id,
              label: subItem.label,
              icon: <DynamicIcon iconName={subcategoryIconName} size={16} />,
              href: '#',
              isSubcategory: true,
              subItems: subItem.subItems.map((ruta) => {
                const routeIconName = ruta.icono || ruta.codigo || 'File';
                return {
                  id: ruta.id,
                  label: ruta.label,
                  icon: <DynamicIcon iconName={routeIconName} size={14} />,
                  href: ruta.path,
                };
              }),
            };
          }

          // Si no tiene subItems, es una ruta directa
          const subIconName = subItem.icono || subItem.codigo || 'File';
          return {
            id: subItem.id,
            label: subItem.label,
            icon: <DynamicIcon iconName={subIconName} size={16} />,
            href: subItem.path,
          };
        }),
      };
    });
  };

  // Usar rutas dinámicas
  // Crear ítem estático de Inicio
  const staticHomeItem: MenuItem = {
    id: 'home',
    label: 'Dashboard',
    icon: <DynamicIcon iconName="Home" size={20} />,
    href: '/',
  };

  // Usar rutas dinámicas y agregar ítem estático al inicio
  const dynamicItems = convertDynamicRoutesToMenuItems();
  const menuItems = [staticHomeItem, ...dynamicItems];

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
        <motion.button
          onClick={() => setIsOpen(true)}
          className="fixed top-4 left-4 z-50 p-2 rounded-md shadow-md transition-colors cursor-pointer"
          style={{
            color: currentPalette.colors.accent,
            backgroundColor: 'transparent',
          }}
          aria-label="Abrir menú"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        >
          <Menu size={24} />
        </motion.button>
      )}
      {isMobile && isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-40"
            onClick={closeMobileSidebar}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
          <motion.div
            className={containerClass}
            style={sidebarStyle}
            initial={{ x: -256 }}
            animate={{ x: 0 }}
            exit={{ x: -256 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
          </motion.div>
        </>
      )}

      <motion.div
        className={containerClass}
        style={sidebarStyle}
        initial={{ x: isMobile ? -256 : 0 }}
        animate={{ x: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <motion.div
          className="flex items-center justify-between p-4 border-b"
          style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <div className="flex items-center justify-center w-full">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
            >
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
            </motion.div>
          </div>

          {isMobile && isOpen && (
            <motion.button
              onClick={closeMobileSidebar}
              className="absolute top-3 right-3 cursor-pointer z-50"
              aria-label="Cerrar menú"
              style={{ color: currentPalette.colors.accent }}
              initial={{ opacity: 0, rotate: -90 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: 90 }}
              transition={{ duration: 0.3 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <X size={24} />
            </motion.button>
          )}
        </motion.div>

        {!isMobile && (
          <motion.button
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
            whileHover={{ scale: 1.15, rotate: 5 }}
            whileTap={{ scale: 0.9 }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring', stiffness: 400, damping: 25 }}
          >
            {isOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </motion.button>
        )}

        <motion.nav
          className="flex-1 mt-4 overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <div className="h-full overflow-y-auto sidebar-nav-inner">
            <motion.ul
              className="space-y-1 px-2"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: {
                    staggerChildren: 0.08,
                    delayChildren: 0.4,
                  },
                },
              }}
            >
              {menuItems.map((item) => (
                <motion.li
                  key={item.id}
                  variants={{
                    hidden: { opacity: 0, x: -20 },
                    visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
                  }}
                >
                  {item.subItems ? (
                    <>
                      <motion.button
                        onClick={(e) => handleIconClick(item, e)}
                        className={`w-full flex items-center p-2 rounded-lg transition-colors cursor-pointer ${pathname.startsWith(item.href)
                          ? 'bg-white/20'
                          : 'hover:bg-white/10'
                          }`}
                        whileHover={{ x: 4, backgroundColor: 'rgba(255, 255, 255, 0.15)' }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.2 }}
                      >
                        <motion.span
                          className="flex-shrink-0"
                          whileHover={{ scale: 1.1, rotate: 10 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                        >
                          {item.icon}
                        </motion.span>
                        {isOpen && (
                          <>
                            <span className="ml-3 flex-1 text-left">{item.label}</span>
                            <motion.div
                              animate={{ rotate: activeSubmenu === item.id ? 90 : 0 }}
                              transition={{ duration: 0.2 }}
                            >
                              <ChevronRight size={16} />
                            </motion.div>
                          </>
                        )}
                      </motion.button>

                      {isOpen && activeSubmenu === item.id && (
                        <AnimatePresence>
                          <motion.ul
                            className="ml-4 mt-1 space-y-1 pl-7 border-l"
                            style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            variants={{
                              hidden: { opacity: 0, y: -10 },
                              visible: {
                                opacity: 1,
                                y: 0,
                                transition: {
                                  staggerChildren: 0.05,
                                },
                              },
                            }}
                            initial="hidden"
                            animate="visible"
                          >
                          {item.subItems.map((subItem) => (
                            <motion.li
                              key={subItem.id}
                              variants={{
                                hidden: { opacity: 0, x: -10 },
                                visible: { opacity: 1, x: 0, transition: { duration: 0.2 } },
                              }}
                            >
                              {/* Renderizar subcategorías (tercer nivel) */}
                              {subItem.isSubcategory && subItem.subItems ? (
                                <>
                                  <motion.button
                                    onClick={(e) => {
                                      e.preventDefault();
                                      setActiveSubcategory(activeSubcategory === subItem.id ? null : subItem.id);
                                    }}
                                    className={`w-full flex items-center p-2 rounded-lg transition-colors cursor-pointer text-sm ${activeSubcategory === subItem.id
                                      ? 'bg-white/20'
                                      : 'hover:bg-white/5'
                                      }`}
                                    whileHover={{ x: 3, backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
                                    whileTap={{ scale: 0.98 }}
                                  >
                                    <motion.span
                                      className="flex-shrink-0"
                                      whileHover={{ scale: 1.08 }}
                                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                                    >
                                      {subItem.icon}
                                    </motion.span>
                                    <span className="ml-3 flex-1 text-left">{subItem.label}</span>
                                    <motion.div
                                      animate={{ rotate: activeSubcategory === subItem.id ? 90 : 0 }}
                                      transition={{ duration: 0.2 }}
                                    >
                                      <ChevronRight size={14} />
                                    </motion.div>
                                  </motion.button>

                                  {/* Mostrar rutas dentro de la subcategoría */}
                                  <AnimatePresence>
                                    {activeSubcategory === subItem.id && (
                                      <motion.ul
                                        className="ml-4 mt-1 space-y-1 pl-4 border-l"
                                        style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.2 }}
                                        variants={{
                                          hidden: { opacity: 0, y: -8 },
                                          visible: {
                                            opacity: 1,
                                            y: 0,
                                            transition: {
                                              staggerChildren: 0.04,
                                            },
                                          },
                                        }}
                                        initial="hidden"
                                        animate="visible"
                                      >
                                      {subItem.subItems.map((ruta) => (
                                        <motion.li
                                          key={ruta.id}
                                          variants={{
                                            hidden: { opacity: 0, x: -8 },
                                            visible: { opacity: 1, x: 0, transition: { duration: 0.2 } },
                                          }}
                                        >
                                          <motion.div
                                            whileHover={{ x: 2 }}
                                            whileTap={{ scale: 0.97 }}
                                          >
                                            <Link
                                              href={ruta.href}
                                              className={`flex items-center p-2 rounded-lg transition-colors cursor-pointer text-xs ${pathname === ruta.href
                                                ? 'bg-white/15'
                                                : 'hover:bg-white/5'
                                                }`}
                                              onClick={closeMobileSidebar}
                                            >
                                              <motion.span
                                                className="flex-shrink-0"
                                                whileHover={{ scale: 1.15 }}
                                              >
                                                {ruta.icon}
                                              </motion.span>
                                              <span className="ml-3">{ruta.label}</span>
                                            </Link>
                                          </motion.div>
                                        </motion.li>
                                      ))}
                                    </motion.ul>
                                    )}
                                  </AnimatePresence>
                                </>
                              ) : (
                                /* Renderizar rutas directas (segundo nivel) */
                                <motion.div
                                  whileHover={{ x: 3 }}
                                  whileTap={{ scale: 0.98 }}
                                >
                                  <Link
                                    href={subItem.href}
                                    className={`flex items-center p-2 rounded-lg transition-colors cursor-pointer ${pathname === subItem.href
                                      ? 'bg-white/15'
                                      : 'hover:bg-white/5'
                                      }`}
                                    onClick={closeMobileSidebar}
                                  >
                                    <motion.span
                                      className="flex-shrink-0"
                                      whileHover={{ scale: 1.1 }}
                                    >
                                      {subItem.icon}
                                    </motion.span>
                                    <span className="ml-3">{subItem.label}</span>
                                  </Link>
                                </motion.div>
                              )}
                            </motion.li>
                          ))}
                        </motion.ul>
                        </AnimatePresence>
                      )}
                    </>
                  ) : (
                      <motion.div
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Link
                          href={item.href}
                          onClick={closeMobileSidebar}
                          className={`flex items-center p-2 rounded-lg transition-colors cursor-pointer ${pathname === item.href
                            ? 'bg-white/20'
                            : 'hover:bg-white/10'
                            }`}
                        >
                          <motion.span
                            className="flex-shrink-0"
                            whileHover={{ scale: 1.15, rotate: 10 }}
                          >
                            {item.icon}
                          </motion.span>
                          {isOpen && <span className="ml-3">{item.label}</span>}
                        </Link>
                      </motion.div>
                    )}
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </motion.nav>
      </motion.div>

      <AnimatePresence mode="wait">
        {!isMobile && !isOpen && activeSubmenu && (
          <>
            <div
              className="fixed inset-0 z-30"
              onClick={closeSubmenu}
            />

            <motion.div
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
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -15 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            >
              <motion.div
                className="px-3 py-2 border-b"
                style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <h3 className="text-sm font-semibold">
                  {menuItems.find(item => item.id === activeSubmenu)?.label}
                </h3>
              </motion.div>
              <motion.nav
                initial="hidden"
                animate="visible"
                exit="hidden"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.05,
                      delayChildren: 0.15,
                    },
                  },
                }}
              >
                <ul>
                  {menuItems.find(item => item.id === activeSubmenu)?.subItems?.map((subItem) => (
                    <motion.li
                      key={subItem.id}
                      variants={{
                        hidden: { opacity: 0, x: -10 },
                        visible: { opacity: 1, x: 0, transition: { duration: 0.2 } },
                      }}
                    >
                      <motion.div
                        whileHover={{ x: 4, backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Link
                          href={subItem.href}
                          className="flex items-center px-4 py-2 text-sm hover:bg-white/10 transition-colors cursor-pointer"
                          onClick={closeSubmenu}
                        >
                          <motion.span
                            className="flex-shrink-0 mr-3"
                            whileHover={{ scale: 1.1 }}
                          >
                            {subItem.icon}
                          </motion.span>
                          <span>{subItem.label}</span>
                        </Link>
                      </motion.div>
                    </motion.li>
                  ))}
                </ul>
              </motion.nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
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
