'use client';

import { ReactNode } from 'react';
import { useLoadSavedTheme } from './load-theme';


interface ThemeProviderWrapperProps {
  children: ReactNode;
}

export const LoginThemeProvider = ({ children }: ThemeProviderWrapperProps) => {
  useLoadSavedTheme();

  return <>{children}</>;
};