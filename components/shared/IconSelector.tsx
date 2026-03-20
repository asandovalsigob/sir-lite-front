'use client';

import type React from 'react';
import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import * as LucideIcons from 'lucide-react';
import { cn } from '@/lib/utils';

type LucideIconName = keyof typeof LucideIcons;

interface IconSelectorProps {
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
}

/**
 * Componente de selección de íconos con importación dinámica.
 * Permite escribir cualquier nombre de ícono de lucide-react y se cargará automáticamente.
 * 
 * Ejemplos de nombres válidos:
 * - Home, Users, Settings, Shield, Car, Building
 * - Calendar, Clock, Mail, Phone, Search
 * - ArrowRight, ChevronDown, Plus, X, Check
 */
export default function IconSelector({
  value,
  onValueChange,
  placeholder = "Seleccionar icono"
}: IconSelectorProps) {
  const [IconComponent, setIconComponent] = useState<React.ComponentType<{ className?: string }> | null>(null);
  const [isValidIcon, setIsValidIcon] = useState(false);

  useEffect(() => {
    if (!value || value.trim() === '') {
      setIconComponent(null);
      setIsValidIcon(false);
      return;
    }

    // Intentar cargar el ícono dinámicamente con debounce
    const loadIcon = () => {
      try {
        // Convertir el input a PascalCase si no lo está
        const formattedName = value
          .split(/[-_\s]/)
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join('') as LucideIconName;

        // Verificar si el ícono existe en Lucide
        if (formattedName in LucideIcons) {
          const Icon = LucideIcons[formattedName] as React.ComponentType<{ className?: string }>;
          setIconComponent(() => Icon);
          setIsValidIcon(true);
        } else {
          setIconComponent(null);
          setIsValidIcon(false);
        }
      } catch {
        setIconComponent(null);
        setIsValidIcon(false);
      }
    };

    // Debounce para no cargar en cada tecla
    const timeoutId = setTimeout(loadIcon, 300);
    return () => clearTimeout(timeoutId);
  }, [value]);

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <div
          className={cn(
            "flex items-center justify-center w-10 h-10 rounded-md border transition-colors",
            isValidIcon
              ? "bg-green-500/10 border-green-500/30 text-green-500"
              : "bg-red-500/10 border-red-500/30 text-red-500"
          )}
        >
          {IconComponent ? (
            <IconComponent className="h-5 w-5" />
          ) : (
            <LucideIcons.HelpCircle className="h-5 w-5" />
          )}
        </div>
        <div className="flex-1">
          <Input
            value={value || ''}
            onChange={(e) => onValueChange(e.target.value)}
            placeholder={placeholder}
            className={cn(
              "transition-colors",
              isValidIcon && "border-primary/30 focus-visible:ring-primary/30"
            )}
          />
        </div>
      </div>
    </div>
  );
}