'use client';

import { useEffect } from 'react';
import { oaxacaPalette, applyThemeStyles } from '@/contexts/ThemeContext';

export const useLoadSavedTheme = () => {
  useEffect(() => {
    const loadTheme = () => {
      const savedPalette = localStorage.getItem('theme-palette');
      if (savedPalette) {
        try {
          const palette = JSON.parse(savedPalette);
          applyThemeStyles(palette);
          return;
        } catch {
          localStorage.removeItem('theme-palette');
        }
      }
      
      applyThemeStyles(oaxacaPalette);
    };

    
    loadTheme();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'theme-palette') {
        loadTheme();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);
};