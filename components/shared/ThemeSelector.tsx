'use client';

import { useState } from 'react';
import { useTheme, ColorPalette } from '@/contexts/ThemeContext';
import { Palette, Check, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export const ThemeSelector = () => {
  const { currentPalette, setCurrentPalette, palettes } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Palette className="w-4 h-4" />
          <span>Tema</span>
          <ChevronDown className={cn("w-4 h-4 transition-transform", isOpen && "rotate-180")} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {palettes.map((palette) => (
          <DropdownMenuItem
            key={palette.id}
            onClick={() => setCurrentPalette(palette)}
            className="flex items-center justify-between gap-2 cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <div
                  className="w-4 h-4 rounded border"
                  style={{ backgroundColor: palette.colors.primary }}
                />
                <div
                  className="w-4 h-4 rounded border"
                  style={{ backgroundColor: palette.colors.secondary }}
                />
              </div>
              <span>{palette.name}</span>
            </div>
            {currentPalette.id === palette.id && (
              <Check className="w-4 h-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};


export const PalettePreview = ({ palette }: { palette: ColorPalette }) => {
  return (
    <div className="flex flex-wrap gap-1 p-2 border rounded-lg">
      {Object.entries(palette.colors).map(([name, color]) => (
        <div key={name} className="flex flex-col items-center">
          <div
            className="w-6 h-6 rounded border"
            style={{ backgroundColor: color }}
            title={`${name}: ${color}`}
          />
          <span className="text-xs text-muted-foreground">{name}</span>
        </div>
      ))}
    </div>
  );
};