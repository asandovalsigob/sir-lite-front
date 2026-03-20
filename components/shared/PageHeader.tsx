'use client';

import { ReactNode } from 'react';
import {
  LucideIcon,
  Shield,
  Users,
  Building,
  BoltIcon,
  Clock4,
  Settings,
  Home,
  Palette,
  Zap
} from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

const iconComponents: Record<string, LucideIcon> = {
  Shield,
  Users,
  Building,
  BoltIcon,
  Clock4,
  Palette,
  Zap,
  Settings,
  Home
};

interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: string;
  children?: ReactNode;
  className?: string;
  variant?: 'default' | 'secondary' | 'accent' | 'gradient';
}

const PageHeaderContent = ({
  title,
  description,
  icon,
  children,
  className = '',
  variant = 'default'
}: PageHeaderProps) => {
  const { currentPalette } = useTheme();
  const IconComponent = icon ? iconComponents[icon] : undefined;

  const getHeaderStyle = () => {
    if (currentPalette.id === 'original') {
      return {
        background: 'linear-gradient(to right, var(--primary), var(--secondary))',
        color: 'var(--header-foreground)'
      };
    }

    switch (variant) {
      case 'gradient':
        return {
          background: 'linear-gradient(to right, var(--primary), var(--secondary))',
          color: 'var(--header-foreground)'
        };
      case 'secondary':
        return {
          backgroundColor: currentPalette.colors.secondary,
          color: currentPalette.colors.sidebarForeground
        };
      case 'accent':
        return {
          backgroundColor: currentPalette.colors.accent,
          color: '#FFFFFF'
        };
      default:
        return {
          backgroundColor: currentPalette.colors.header || currentPalette.colors.primary,
          color: currentPalette.colors.headerForeground || currentPalette.colors.sidebarForeground
        };
    }
  };

  const headerStyle = getHeaderStyle();

  return (
    <div
      className={`flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 p-6 rounded-xl shadow-sm ${className}`}
      style={headerStyle}
    >
     
      <div className="flex flex-col w-full sm:w-auto">
        <div className="flex items-center justify-between sm:justify-start w-full">
          <h1 className="text-2xl sm:text-3xl font-bold">{title}</h1>
       
          {IconComponent && <IconComponent className="sm:hidden w-5 h-5 ml-2 flex-shrink-0" />}
        </div>

       
        {description && (
          <p className="hidden sm:flex opacity-90 mt-2 items-center">
            {IconComponent && <IconComponent className="w-4 h-4 mr-2" />}
            {description}
          </p>
        )}
      </div>

    
      {children && <div className="flex-shrink-0 mt-4 sm:mt-0">{children}</div>}
    </div>
  );
};

export const PageHeader = (props: PageHeaderProps) => {
  return <PageHeaderContent {...props} />;
};