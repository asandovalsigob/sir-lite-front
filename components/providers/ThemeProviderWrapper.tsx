'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

interface ThemeProviderWrapperProps {
  children: ReactNode;
}

export const ThemeProviderWrapper = ({ children }: ThemeProviderWrapperProps) => {
  const { currentPalette } = useTheme();
  const [isThemeLoaded, setIsThemeLoaded] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    
    // Aplicar todas las variables de color
    Object.entries(currentPalette.colors).forEach(([key, value]) => {
      if (value.includes('linear-gradient')) {
        // Para degradados, aplicar directamente
        root.style.setProperty(`--${key}`, value);
      } else {
        root.style.setProperty(`--${key}`, value);
      }
    });
    
    // Variables específicas para shadcn
    root.style.setProperty('--popover', currentPalette.colors.card);
    root.style.setProperty('--popover-foreground', currentPalette.colors.cardForeground);
    root.style.setProperty('--accent', currentPalette.colors.accent);
    root.style.setProperty('--accent-foreground', currentPalette.colors.accentForeground || '#FFFFFF');
    root.style.setProperty('--destructive', currentPalette.colors.error);
    root.style.setProperty('--destructive-foreground', '#FFFFFF');
    root.style.setProperty('--ring', currentPalette.colors.border);
    root.style.setProperty('--input', currentPalette.colors.background);
    
    // Variables de chart
    root.style.setProperty('--chart-1', currentPalette.colors.primary);
    root.style.setProperty('--chart-2', currentPalette.colors.secondary);
    root.style.setProperty('--chart-3', currentPalette.colors.accent);
    root.style.setProperty('--chart-4', currentPalette.colors.success);
    root.style.setProperty('--chart-5', currentPalette.colors.warning);
    
    // Variables de sidebar
    root.style.setProperty('--sidebar', currentPalette.colors.sidebar);
    root.style.setProperty('--sidebar-foreground', currentPalette.colors.sidebarForeground);
    root.style.setProperty('--sidebar-border', currentPalette.colors.border);
    
    // Variables de header
    root.style.setProperty('--header', currentPalette.colors.header);
    root.style.setProperty('--header-foreground', currentPalette.colors.headerForeground);
    
    
    setIsThemeLoaded(true);
    
  }, [currentPalette]);

  
  if (!isThemeLoaded) {
    return (
      <div style={{ 
        visibility: 'hidden',
        height: '100vh',
        width: '100%'
      }}>
        {children}
      </div>
    );
  }

  return <>{children}</>;
};