'use client';

import type React from 'react';
import { useState, useEffect } from 'react';
import * as LucideIcons from 'lucide-react';

type LucideIconName = keyof typeof LucideIcons;

interface ModuleIconProps {
  iconName?: string | null;
  className?: string;
  size?: number;
}

/**
 * Componente para renderizar íconos de módulos con importación dinámica.
 * Soporta cualquier ícono de lucide-react.
 * 
 * @param iconName - Nombre del ícono de lucide-react (ej: "Home", "Users", "Settings")
 * @param className - Clases CSS adicionales
 * @param size - Tamaño del ícono (opcional)
 */
export default function ModuleIcon({ iconName, className = "h-4 w-4", size }: ModuleIconProps) {
  const [IconComponent, setIconComponent] = useState<React.ComponentType<{ className?: string; size?: number }> | null>(null);

  useEffect(() => {
    if (!iconName || iconName.trim() === '') {
      setIconComponent(null);
      return;
    }

    const loadIcon = () => {
      try {
        // Convertir el input a PascalCase si no lo está
        const formattedName = iconName
          .split(/[-_\s]/)
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join('') as LucideIconName;

        // Verificar si el ícono existe en Lucide
        if (formattedName in LucideIcons) {
          const Icon = LucideIcons[formattedName] as React.ComponentType<{ className?: string; size?: number }>;
          setIconComponent(() => Icon);
        } else {
          setIconComponent(null);
        }
      } catch {
        setIconComponent(null);
      }
    };

    loadIcon();
  }, [iconName]);

  const props = {
    className,
    ...(size && { size })
  };
  
  if (!IconComponent) {
    return <LucideIcons.HelpCircle {...props} />;
  }
  
  return <IconComponent {...props} />;
}

/**
 * Hook para obtener información sobre un ícono de forma dinámica.
 * Útil cuando necesitas cargar el componente del ícono en tiempo de ejecución.
 * 
 * @param iconName - Nombre del ícono de lucide-react
 * @returns Estado de carga, componente del ícono y validez
 */
export function useIconInfo(iconName?: string | null) {
  const [iconInfo, setIconInfo] = useState<{
    exists: boolean;
    component: React.ComponentType<{ className?: string; size?: number }> | null;
    name: string;
    isLoading: boolean;
  }>({
    exists: false,
    component: null,
    name: 'HelpCircle',
    isLoading: true
  });

  useEffect(() => {
    if (!iconName || iconName.trim() === '') {
      setIconInfo({
        exists: false,
        component: LucideIcons.HelpCircle,
        name: 'HelpCircle',
        isLoading: false
      });
      return;
    }

    const loadIconInfo = () => {
      try {
        // Convertir el input a PascalCase si no lo está
        const formattedName = iconName
          .split(/[-_\s]/)
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join('') as LucideIconName;

        // Verificar si el ícono existe en Lucide
        if (formattedName in LucideIcons) {
          const Icon = LucideIcons[formattedName] as React.ComponentType<{ className?: string; size?: number }>;
          setIconInfo({
            exists: true,
            component: Icon,
            name: formattedName,
            isLoading: false
          });
        } else {
          setIconInfo({
            exists: false,
            component: LucideIcons.HelpCircle,
            name: 'HelpCircle',
            isLoading: false
          });
        }
      } catch {
        setIconInfo({
          exists: false,
          component: LucideIcons.HelpCircle,
          name: 'HelpCircle',
          isLoading: false
        });
      }
    };

    loadIconInfo();
  }, [iconName]);

  return iconInfo;
}