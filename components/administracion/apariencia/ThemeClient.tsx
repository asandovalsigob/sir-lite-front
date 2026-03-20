'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useTheme, palettes } from '@/contexts/ThemeContext';
import { Palette, Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export function ThemeClient() {
  const { currentPalette, setCurrentPalette } = useTheme();
  const [selectedPalette, setSelectedPalette] = useState(currentPalette);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isMobile, setIsMobile] = useState(false);


  useEffect(() => {
    if (currentPalette && !isInitialized) {
      setSelectedPalette(currentPalette);
      setIsInitialized(true);
    }

    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [currentPalette, isInitialized]);

  useEffect(() => {
    if (isInitialized) {
      setSelectedPalette(currentPalette);
    }
  }, [currentPalette, isInitialized]);

  const handleApplyTheme = (palette = selectedPalette) => {
    setSelectedPalette(palette);
    setCurrentPalette(palette);
  };

  if (!isInitialized) {
    return (
      <div className="flex justify-center items-center h-64">
        <motion.div
          className="rounded-full h-8 w-8 border-b-2 border-primary"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        />
      </div>
    );
  }

  return (
    <>
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
        }}
      >
        {/* Card de Selección de Tema */}
        <motion.div
          className="lg:col-span-2 w-full"
          variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.3 } } }}
        >
          <Card className="w-full">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Palette className="w-5 h-5 mr-2" />
                Seleccionar Tema
              </CardTitle>
              {!isMobile && (
                <CardDescription>
                  Elige entre las paletas de colores disponibles para personalizar la apariencia del sistema
                </CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
                initial="hidden"
                animate="visible"
                variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } } }}
              >
                <AnimatePresence>
                  {palettes.map((palette) => (
                    <motion.div
                      key={palette.id}
                      className={`border-2 rounded-lg p-4 cursor-pointer transition-all w-full md:w-auto ${selectedPalette.id === palette.id
                          ? 'border-primary ring-2 ring-primary/20'
                          : 'border-border hover:border-primary/50'
                        }`}
                      onClick={() => handleApplyTheme(palette)}
                      variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.3 } } }}
                      exit={{ opacity: 0, y: 20 }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium text-card-foreground">{palette.name}</h3>
                        {selectedPalette.id === palette.id && (
                          <Check className="w-4 h-4 text-primary" />
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1">
                        <motion.div
                          className="w-6 h-6 rounded border"
                          style={{ backgroundColor: palette.colors.primary }}
                          title={`Primary: ${palette.colors.primary}`}
                          whileHover={{ scale: 1.05 }}
                        />
                        <motion.div
                          className="w-6 h-6 rounded border"
                          style={{ backgroundColor: palette.colors.secondary }}
                          title={`Secondary: ${palette.colors.secondary}`}
                          whileHover={{ scale: 1.05 }}
                        />
                        <motion.div
                          className="w-6 h-6 rounded border"
                          style={{ backgroundColor: palette.colors.header }}
                          title={`Encabezado: ${palette.colors.header}`}
                          whileHover={{ scale: 1.05 }}
                        />
                        <motion.div
                          className="w-6 h-6 rounded border"
                          style={{ backgroundColor: palette.colors.accent }}
                          title={`Accent: ${palette.colors.accent}`}
                          whileHover={{ scale: 1.05 }}
                        />
                        <motion.div
                          className="w-6 h-6 rounded border"
                          style={{ backgroundColor: palette.colors.background }}
                          title={`Background: ${palette.colors.background}`}
                          whileHover={{ scale: 1.05 }}
                        />
                      </div>

                      <motion.div className="mt-3 text-xs text-muted-foreground" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
                        <div className="grid grid-cols-2 gap-1">
                          <span>Primario: {palette.colors.primary}</span>
                          <span>Secundario: {palette.colors.secondary}</span>
                        </div>
                      </motion.div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>

              {!isMobile && (
                <motion.div className="flex gap-3 mt-6 pt-4 border-t" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                  <Button
                    onClick={() => handleApplyTheme()}
                    disabled={selectedPalette.id === currentPalette.id}
                  >
                    {selectedPalette.id === currentPalette.id ? 'Tema Actual' : 'Aplicar Tema'}
                  </Button>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Card de Vista Previa */}
        <motion.div
          className="w-full"
          variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.3 } } }}
        >
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Vista Previa</CardTitle>
              <CardDescription>
                Previsualización del tema seleccionado
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <motion.div
                  className="p-4 rounded-lg"
                  style={{ backgroundColor: selectedPalette.colors.primary }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="text-sm font-medium" style={{ color: selectedPalette.colors.sidebarForeground }}>
                    Color Primario
                  </p>
                </motion.div>

                <motion.div
                  className="p-4 rounded-lg"
                  style={{ backgroundColor: selectedPalette.colors.secondary }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="text-sm font-medium" style={{ color: selectedPalette.colors.sidebarForeground }}>
                    Color Secundario
                  </p>
                </motion.div>

                <motion.div
                  className="p-4 rounded-lg"
                  style={{ backgroundColor: selectedPalette.colors.header }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="text-sm font-medium" style={{ color: selectedPalette.colors.sidebarForeground }}>
                    Color encabezado
                  </p>
                </motion.div>

                <motion.div
                  className="p-4 rounded-lg border"
                  style={{ backgroundColor: selectedPalette.colors.card }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="text-sm font-medium" style={{ color: selectedPalette.colors.cardForeground }}>
                    Tarjeta de Contenido
                  </p>
                  <p className="text-xs" style={{ color: selectedPalette.colors.mutedForeground }}>
                    Texto secundario en tarjeta
                  </p>
                </motion.div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Card de Información */}
      <motion.div
        className="mt-6 w-full"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Información</CardTitle>
            <CardDescription>
              La personalización de apariencia está disponible solo para usuarios administrativos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• Los cambios de tema se aplican inmediatamente a toda la aplicación</li>
              <li>• Tu preferencia de tema se guarda automáticamente</li>
              <li>• Puedes cambiar entre temas en cualquier momento</li>
            </ul>
          </CardContent>
        </Card>
      </motion.div>
    </>
  );
}