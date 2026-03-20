'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export interface ColorPalette {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    accentForeground: string;
    background: string;
    foreground: string;
    card: string;
    cardForeground: string;
    sidebar: string;
    sidebarForeground: string;
    header: string; 
    headerForeground: string; 
    border: string;
    muted: string;
    mutedForeground: string;
    success: string;
    warning: string;
    error: string;
    info: string;
  };
}

export const oaxacaPalette: ColorPalette = {
  id: 'oficial',
  name: 'Oficial',
  colors: {
    primary: '#9D2449', 
    secondary: '#133B5D', 
    accent: '#F44C63', 
    accentForeground: '#FFFFFF',
    background: '#FFFFFF',
    foreground: '#2d2b27',
    card: '#FFFFFF',
    cardForeground: '#2d2b27',
    sidebar: '#9D2449', // SOLIDO
    sidebarForeground: '#FFFFFF',
    header: '#9D2449',
    headerForeground: '#FFFFFF',
    border: '#9ca3af', // Gris más oscuro
    muted: '#F3F4F6',
    mutedForeground: '#6B7280',
    success: '#59B038', 
    warning: '#F99827', 
    error: '#BE41BD', 
    info: '#00B0DA', 
  },
};

export const oaxacaPaletteBi: ColorPalette = {
  id: 'oficialbi',
  name: 'Oficial-Bicolor',
  colors: {
    primary: '#9D2449', 
    secondary: '#133B5D', 
    accent: '#F44C63', 
    accentForeground: '#FFFFFF',
    background: '#FFFFFF',
    foreground: '#2d2b27',
    card: '#FFFFFF',
    cardForeground: '#2d2b27',
    sidebar: '#9D2449', // SOLIDO
    sidebarForeground: '#FFFFFF',
    header: '#285C4D',
    headerForeground: '#FFFFFF',
    border: '#9ca3af', // Gris más oscuro
    muted: '#F3F4F6',
    mutedForeground: '#6B7280',
    success: '#59B038', 
    warning: '#F99827', 
    error: '#BE41BD', 
    info: '#00B0DA', 
  },
};

export const oaxacaAlternativo: ColorPalette = {
  id: 'alternativo',
  name: 'Alternativo',
  colors: {
    primary: '#133B5D', 
    secondary: '#9D2449', 
    accent: '#00B0DA', 
    accentForeground: '#FFFFFF',
    background: '#F8FAFC',
    foreground: '#1F2937',
    card: '#FFFFFF',
    cardForeground: '#1F2937',
    sidebar: '#133B5D', // SOLIDO
    sidebarForeground: '#FFFFFF',
    header: '#133B5D',
    headerForeground: '#FFFFFF',
    border: '#9ca3af',
    muted: '#F3F4F6',
    mutedForeground: '#6B7280',
    success: '#59B038',
    warning: '#F99827',
    error: '#F44C63',
    info: '#5878B8',
  },
};

export const oaxacaTierra: ColorPalette = {
  id: 'tierra',
  name: 'Tierra',
  colors: {
    primary: '#81673b', 
    secondary: '#9D2449', 
    accent: '#F99827',
    accentForeground: '#FFFFFF', 
    background: '#FEF7EC',
    foreground: '#2d2b27',
    card: '#FFFFFF',
    cardForeground: '#2d2b27',
    sidebar: '#81673b', // SOLIDO
    sidebarForeground: '#FFFFFF',
    header: '#81673b', 
    headerForeground: '#FFFFFF',
    border: '#9ca3af',
    muted: '#F5F5F5',
    mutedForeground: '#737373',
    success: '#59B038',
    warning: '#F99827',
    error: '#BE41BD',
    info: '#00B0DA',
  },
};

export const oaxacaPurpura: ColorPalette = {
  id: 'purpura',
  name: 'Púrpura',
  colors: {
    primary: '#BE41BD',
    secondary: '#9D2449',
    accent: '#F44C63',
    accentForeground: '#FFFFFF',
    background: '#FFFFFF',
    foreground: '#2d2b27',
    card: '#FFFFFF',
    cardForeground: '#2d2b27',
    sidebar: '#BE41BD', // SOLIDO
    sidebarForeground: '#FFFFFF',
    header: '#BE41BD', 
    headerForeground: '#FFFFFF',
    border: '#9ca3af',
    muted: '#F3F4F6',
    mutedForeground: '#6B7280',
    success: '#59B038',
    warning: '#F99827',
    error: '#F44C63',
    info: '#00B0DA',
  },
};

export const oaxacaVerde: ColorPalette = {
  id: 'verde',
  name: 'Verde',
  colors: {
    primary: '#285C4D',
    secondary: '#133B5D',
    accent: '#00B0DA',
    accentForeground: '#FFFFFF',
    background: '#FFFFFF',
    foreground: '#2d2b27',
    card: '#FFFFFF',
    cardForeground: '#2d2b27',
    sidebar: '#285C4D', // SOLIDO
    sidebarForeground: '#FFFFFF',
    header: '#285C4D',
    headerForeground: '#FFFFFF',
    border: '#9ca3af',
    muted: '#F3F4F6',
    mutedForeground: '#6B7280',
    success: '#285C4D',
    warning: '#F99827',
    error: '#BE41BD',
    info: '#00B0DA',
  },
};
export const oaxacaOriginal: ColorPalette = {
  id: 'original',
  name: 'Migob',
  colors: {
    primary: '#2d2b27',          
    secondary: '#81673b',        
    accent: '#D97706',           
    accentForeground: '#FFFFFF',
    background: '#FFFFFF',       
    foreground: '#2d2b27',       
    card: '#FFFFFF',              
    cardForeground: '#2d2b27',    
    sidebar: 'linear-gradient(to bottom, #2d2b27, #81673b)',
    sidebarForeground: '#FFFFFF', 
    header: '#2d2b27',            
    headerForeground: '#FFFFFF',  
    border: '#D1D5DB',           
    muted: '#F3F4F6',            
    mutedForeground: '#6B7280',  
    success: '#10B981',          
    warning: '#F59E0B',          
    error: '#EF4444',            
    info: '#3B82F6',             
  },
};

export const palettes: ColorPalette[] = [
  oaxacaPalette,
  oaxacaPaletteBi,
  oaxacaOriginal,
  oaxacaAlternativo,
  oaxacaTierra,
  oaxacaPurpura,
  oaxacaVerde,
];

interface ThemeContextType {
  currentPalette: ColorPalette;
  setCurrentPalette: (palette: ColorPalette) => void;
  palettes: ColorPalette[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const applyThemeStyles = (palette: ColorPalette) => {
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    
    Object.entries(palette.colors).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });
    
    root.style.setProperty('--popover', palette.colors.card);
    root.style.setProperty('--popover-foreground', palette.colors.cardForeground);
    root.style.setProperty('--accent', palette.colors.accent); 
    root.style.setProperty('--accent-foreground', palette.colors.accentForeground || '#FFFFFF'); 
    root.style.setProperty('--destructive', palette.colors.error);
    root.style.setProperty('--destructive-foreground', '#FFFFFF');
    root.style.setProperty('--ring', palette.colors.border);
    root.style.setProperty('--input', palette.colors.background);
    root.style.setProperty('--header', palette.colors.header);
    root.style.setProperty('--header-foreground', palette.colors.headerForeground);
    root.style.setProperty('--chart-1', palette.colors.primary);
    root.style.setProperty('--chart-2', palette.colors.secondary);
    root.style.setProperty('--chart-3', palette.colors.accent);
    root.style.setProperty('--chart-4', palette.colors.success);
    root.style.setProperty('--chart-5', palette.colors.warning);
    
    root.style.setProperty('--sidebar', palette.colors.sidebar);
    root.style.setProperty('--sidebar-foreground', palette.colors.sidebarForeground);
    root.style.setProperty('--sidebar-border', palette.colors.border);
  }
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPalette, setCurrentPalette] = useState<ColorPalette>(oaxacaPalette);

  useEffect(() => {
    const savedPalette = localStorage.getItem('theme-palette');
    if (savedPalette) {
      try {
        const palette = JSON.parse(savedPalette);
        setCurrentPalette(palette);
        applyThemeStyles(palette);
      } catch {
        localStorage.removeItem('theme-palette');
        applyThemeStyles(oaxacaPalette);
      }
    } else {
      applyThemeStyles(oaxacaPalette);
    }
  }, []);

  const updatePalette = (palette: ColorPalette) => {
    setCurrentPalette(palette);
    localStorage.setItem('theme-palette', JSON.stringify(palette));
    applyThemeStyles(palette);
  };

  return (
    <ThemeContext.Provider value={{
      currentPalette,
      setCurrentPalette: updatePalette,
      palettes,
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};