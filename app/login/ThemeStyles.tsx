'use client';

import { useTheme } from '@/contexts/ThemeContext';
import { useEffect } from 'react';

export function ThemeStyles() {
  const { currentPalette } = useTheme();

  useEffect(() => {
    
    const root = document.documentElement;
    
    if (currentPalette.id === 'original') {
      root.style.setProperty('--login-side-panel', 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)');
      root.style.setProperty('--login-mobile-header', 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)');
    } else {
      root.style.setProperty('--login-side-panel', 'var(--primary)');
      root.style.setProperty('--login-mobile-header', 'var(--primary)');
    }
  }, [currentPalette]);

  return null;
}