'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Zap, Plus, Loader2, X, CheckCircle2, AlertCircle, Clock, Edit2 } from 'lucide-react';
import { createModulo, getModulosPorCategoria } from '@/actions/moduloActions';
import { createAccion } from '@/actions/accionActions';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import type { RouteInfo } from '@/lib/routes';

interface BulkCreateModulosModalProps {
  rutasSinModulos: RouteInfo[];
}

interface ConsoleLog {
  id: string;
  type: 'info' | 'success' | 'error' | 'warning';
  message: string;
  timestamp: Date;
}

interface ModuloCreacion {
  id: string;
  nombre: string;
  categoria: string;
  path: string;
  codigo: string;
  estado: 'pendiente' | 'procesando' | 'completado' | 'error' | 'validacion';
  mensaje?: string;
  codigoEditado?: string;
}

// Función para generar el código desde el path
const generateCodeFromPath = (path: string): string => {
  if (!path) return '';
  const pathParts = path.split('/').filter(part => part.length > 0);
  // Para rutas de 3 niveles, usar el tercero; para 2 niveles, usar el segundo
  const targetPart = pathParts.length >= 3 ? pathParts[2] : (pathParts.length === 2 ? pathParts[1] : pathParts[0]);
  return targetPart ? targetPart.toUpperCase() : '';
};

// Función para generar el nombre desde el path (kebab-case a Title Case)
const generateNameFromPath = (path: string): string => {
  if (!path) return '';
  const pathParts = path.split('/').filter(part => part.length > 0);
  // Para rutas de 3 niveles, usar el tercero; para 2 niveles, usar el segundo
  const targetPart = pathParts.length >= 3 ? pathParts[2] : (pathParts.length === 2 ? pathParts[1] : pathParts[0]);
  if (!targetPart) return '';
  
  return targetPart
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

// Función para generar la descripción desde el path
const generateDescriptionFromPath = (path: string): string => {
  if (!path) return '';
  const pathParts = path.split('/').filter(part => part.length > 0 && !part.startsWith('['));

  if (pathParts.length === 0) return '';

  // Para rutas de 3 niveles: primera = categoría, segunda = subcategoría, tercera = módulo
  if (pathParts.length >= 3) {
    const subcategoria = pathParts[1];
    const modulo = pathParts[2]
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
    return `Módulo de ${modulo} en ${subcategoria}`;
  }

  // Para rutas de 2 niveles
  const modulo = pathParts[0];
  const partes = [modulo];
  if (pathParts.length > 1) {
    partes.push(pathParts[1]);
  }
  return `Módulo de ${partes.join(', ')}`;
};

// Función para generar la categoría desde el path
const generateCategoryFromPath = (path: string): string => {
  if (!path) return '';
  const pathParts = path.split('/').filter(part => part.length > 0 && !part.startsWith('['));
  
  if (pathParts.length === 0) return '';
  
  const firstPart = pathParts[0].toLowerCase();
  
  const categoryMap: Record<string, string> = {
    'recaudacion': 'Recaudación',
    'contribuyente': 'Contribuyente',
    'tramites': 'Trámites',
    'ley-de-ingresos': 'Ley de Ingresos',
    'infracciones': 'Infracciones',
    'administracion': 'Administración',
  };
  
  return categoryMap[firstPart] || '';
};

// Función para generar la subcategoría desde el path
const generateSubcategoryFromPath = (path: string): string => {
  if (!path) return '';
  const pathParts = path.split('/').filter(part => part.length > 0 && !part.startsWith('['));
  
  // Solo devolver subcategoría si hay 3+ niveles
  if (pathParts.length >= 3) {
    return pathParts[1]
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
  
  return '';
};

// Función para capitalizar
const capitalize = (str: string): string => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

// Función para remover acentos de una cadena
const removeAccents = (str: string): string => {
  if (!str) return '';
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
};

export const BulkCreateModulosModal = ({
  rutasSinModulos,
}: BulkCreateModulosModalProps) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [logs, setLogs] = useState<ConsoleLog[]>([]);
  const [modulosCreacion, setModulosCreacion] = useState<ModuloCreacion[]>([]);
  const [selectedRutas, setSelectedRutas] = useState<Set<string>>(new Set());
  const [modulosPorCategoria, setModulosPorCategoria] = useState<Record<string, number>>({});
  const [editandoCodigo, setEditandoCodigo] = useState<string | null>(null);
  const [codigoTemp, setCodigoTemp] = useState<string>('');
  const [codigosEditados, setCodigosEditados] = useState<Record<string, string>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  // Cargar cantidad de módulos por categoría cuando se abre el modal
  useEffect(() => {
    if (isOpen) {
      loadModulosExistentes();
    }
  }, [isOpen]);

  const loadModulosExistentes = async () => {
    const response = await getModulosPorCategoria();
    if (!response.error && response.data) {
      const contadores: Record<string, number> = {};
      Object.keys(response.data).forEach((categoria) => {
        const modulos = response.data?.[categoria];
        contadores[categoria] = modulos?.length || 0;
      });
      setModulosPorCategoria(contadores);
      console.log('📊 Módulos por categoría cargados:', contadores);
    }
  };

  // Calcular orden por categoría, considerando los módulos ya existentes
  const calcularOrdenPorCategoria = (rutasSeleccionadas: RouteInfo[]) => {
    const contadores = { ...modulosPorCategoria };
    
    return rutasSeleccionadas.map((ruta) => {
      const categoria = generateCategoryFromPath(ruta.path);
      // Incrementar el contador para esta categoría
      contadores[categoria] = (contadores[categoria] || 0) + 1;
      return {
        path: ruta.path,
        categoria,
        orden: contadores[categoria],
      };
    });
  };

  const rutasSeleccionadas = rutasSinModulos.filter(r => selectedRutas.has(r.path));
  const rutasConOrden = calcularOrdenPorCategoria(rutasSeleccionadas);

  // Auto-scroll al final
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [modulosCreacion]);

  const addLog = (type: ConsoleLog['type'], message: string) => {
    const newLog: ConsoleLog = {
      id: `${Date.now()}-${Math.random()}`,
      type,
      message,
      timestamp: new Date(),
    };
    setLogs(prev => [...prev, newLog]);
  };

  const toggleRuta = (path: string) => {
    const newSelected = new Set(selectedRutas);
    if (newSelected.has(path)) {
      newSelected.delete(path);
    } else {
      newSelected.add(path);
    }
    setSelectedRutas(newSelected);
  };

  const toggleAll = () => {
    if (selectedRutas.size === rutasSinModulos.length) {
      setSelectedRutas(new Set());
    } else {
      setSelectedRutas(new Set(rutasSinModulos.map(r => r.path)));
    }
  };

  const handleEditCodigo = (moduloId: string, codigoActual?: string) => {
    // Si estamos en vista previa (antes de crear)
    if (modulosCreacion.length === 0) {
      const codigo = codigosEditados[moduloId] || codigoActual || generateCodeFromPath(moduloId);
      setEditandoCodigo(moduloId);
      setCodigoTemp(codigo);
    } else {
      // Si estamos en proceso de creación
      const modulo = modulosCreacion.find(m => m.id === moduloId);
      if (modulo) {
        setEditandoCodigo(moduloId);
        setCodigoTemp(modulo.codigoEditado || modulo.codigo);
      }
    }
  };

  const handleSaveCodigo = (moduloId: string) => {
    const codigoLimpio = codigoTemp.trim().toUpperCase();
    
    if (codigoLimpio.length === 0) {
      toast({
        title: 'Error',
        description: 'El código no puede estar vacío',
        variant: 'destructive',
      });
      return;
    }
    
    if (codigoLimpio.length > 20) {
      toast({
        title: 'Error',
        description: `El código debe tener máximo 20 caracteres (tiene ${codigoLimpio.length})`,
        variant: 'destructive',
      });
      return;
    }

    // Si estamos en vista previa (antes de crear)
    if (modulosCreacion.length === 0) {
      setCodigosEditados(prev => ({
        ...prev,
        [moduloId]: codigoLimpio,
      }));
    } else {
      // Si estamos en proceso de creación
      setModulosCreacion(prev =>
        prev.map(m =>
          m.id === moduloId
            ? {
                ...m,
                codigoEditado: codigoLimpio,
                estado: 'pendiente' as const,
                mensaje: undefined,
              }
            : m
        )
      );
    }
    
    setEditandoCodigo(null);
    setCodigoTemp('');
  };

  const handleCancelEdit = () => {
    setEditandoCodigo(null);
    setCodigoTemp('');
  };

  const handleBulkCreate = async () => {
    if (rutasSeleccionadas.length === 0) {
      addLog('warning', 'No hay rutas seleccionadas para crear');
      return;
    }

    setIsLoading(true);
    setLogs([]);
    const modulosIniciales = rutasSeleccionadas.map((r) => {
      const codigoGenerado = generateCodeFromPath(r.path);
      const codigoEditado = codigosEditados[r.path];
      const codigo = codigoEditado || codigoGenerado;
      const esCodigoLargo = codigo.length > 20;
      return {
        id: r.path,
        nombre: capitalize(generateNameFromPath(r.path)),
        categoria: generateCategoryFromPath(r.path),
        path: r.path,
        codigo: codigoGenerado,
        estado: esCodigoLargo ? ('validacion' as const) : ('pendiente' as const),
        mensaje: esCodigoLargo ? `Código muy largo (${codigo.length} caracteres). Máximo 20.` : undefined,
        codigoEditado: codigoEditado,
      };
    });
    
    // Guardar snapshot local para usar durante todo el flujo sin depender del estado async
    setModulosCreacion(modulosIniciales);
    const modulosSnapshot = new Map(modulosIniciales.map((m) => [m.id, m]));
    
    addLog('info', `🚀 Iniciando creación de ${rutasSeleccionadas.length} módulos...`);
    
    // Mostrar el estado actual de módulos por categoría
    const categoriasInfo = Object.entries(modulosPorCategoria)
      .map(([cat, count]) => `${cat}: ${count}`)
      .join(', ');
    addLog('info', `📊 Estado actual - ${categoriasInfo || 'Sin módulos aún'}`);

    let modulosExitosos = 0;
    let modulosFallidos = 0;
    let modulosOmitidos = 0;

    for (const moduloInfo of rutasConOrden) {
      const ruta = rutasSinModulos.find(r => r.path === moduloInfo.path);
      if (!ruta) continue;

      // Tomar siempre del snapshot local (incluye códigos editados antes de crear)
      const moduloActual = modulosSnapshot.get(ruta.path);

      // Verificar si el módulo está en estado de validación (código muy largo)
      if (moduloActual?.estado === 'validacion') {
        addLog('warning', `⚠️ Omitiendo ${moduloActual.nombre}: Código muy largo sin corregir`);
        modulosOmitidos++;
        continue;
      }

      try {
        // Actualizar estado a procesando
        setModulosCreacion(prev => 
          prev.map(m => m.id === ruta.path ? { ...m, estado: 'procesando' as const } : m)
        );

        // Usar código editado si existe, sino generar desde path
        const codigoFinal = moduloActual?.codigoEditado || moduloActual?.codigo || generateCodeFromPath(ruta.path);
        
        const moduloData = {
          codigo: codigoFinal,
          nombre: capitalize(generateNameFromPath(ruta.path)),
          descripcion: generateDescriptionFromPath(ruta.path),
          icono: null,
          categoria: moduloInfo.categoria,
          subcategoria: generateSubcategoryFromPath(ruta.path) || null,
          orden_visualizacion: moduloInfo.orden,
          activo: true,
          path: removeAccents(ruta.path),
        };

        const response = await createModulo(moduloData);

        if (response.error) {
          setModulosCreacion(prev => 
            prev.map(m => m.id === ruta.path 
              ? { ...m, estado: 'error' as const, mensaje: response.message } 
              : m
            )
          );
          modulosFallidos++;
          continue;
        }

        if (response.message === 'Ya existe un módulo con este código') {
          setModulosCreacion(prev => 
            prev.map(m => m.id === ruta.path 
              ? { ...m, estado: 'error' as const, mensaje: 'Módulo ya existe' } 
              : m
            )
          );
          continue;
        }

        // Actualizar estado a completado
        setModulosCreacion(prev => 
          prev.map(m => m.id === ruta.path 
            ? { ...m, estado: 'completado' as const, mensaje: `Orden: ${moduloInfo.orden}` } 
            : m
          )
        );
        modulosExitosos++;

        // Crear las 5 acciones predefinidas
        if (response.data) {
          const moduloCreado = response.data;
          const pathParts = moduloCreado.path?.split('/').filter(Boolean) || [];
          const modulo = pathParts[0] || '';
          const seccion = pathParts[1] || '';

          const permisos = [
            {
              tipo: 'access',
              descripcionTemplate: 'Permite el acceso al modulo'
            },
            {
              tipo: 'create',
              descripcionTemplate: 'Permite la creacion en el modulo'
            },
            {
              tipo: 'read',
              descripcionTemplate: 'Permite la lectura en el modulo'
            },
            {
              tipo: 'update',
              descripcionTemplate: 'Permite la actualizacion en el modulo'
            },
            {
              tipo: 'delete',
              descripcionTemplate: 'Permite la eliminacion en el modulo'
            }
          ];

          let accionesCreadas = 0;

          for (const permiso of permisos) {
            const accionData = {
              id_modulo: moduloCreado.id_modulo,
              codigo: `${modulo.toUpperCase()}.${seccion.toUpperCase()}.${permiso.tipo.toUpperCase()}`,
              nombre: capitalize(moduloCreado.nombre),
              descripcion: capitalize(`${permiso.descripcionTemplate} ${modulo}, seccion de ${seccion}`),
              requiere_autorizacion: false,
              nivel_criticidad: 'BAJO',
              orden_visualizacion: moduloCreado.orden_visualizacion,
              activo: true
            };

            const accionResponse = await createAccion(accionData);
            if (!accionResponse.error) {
              accionesCreadas++;
            }
          }

          if (accionesCreadas === 5) {
            addLog('success', `  📌 5 acciones predefinidas creadas`);
          } else {
            addLog('warning', `  ⚠️ Solo ${accionesCreadas} de 5 acciones se crearon`);
          }
        }
      } catch (error) {
        addLog('error', `❌ Error inesperado en ${ruta.path}: ${error instanceof Error ? error.message : 'Error desconocido'}`);
        modulosFallidos++;
      }
    }

    addLog('info', `\n📊 Resumen final:`);
    addLog('success', `   ✅ Módulos creados: ${modulosExitosos}`);
    if (modulosFallidos > 0) {
      addLog('error', `   ❌ Módulos fallidos: ${modulosFallidos}`);
    }
    if (modulosOmitidos > 0) {
      addLog('warning', `   ⚠️ Módulos omitidos: ${modulosOmitidos}`);
    }

    setIsLoading(false);

    // Toast de confirmación
    toast({
      title: 'Proceso completado',
      description: `${modulosExitosos} módulos creados exitosamente${modulosOmitidos > 0 ? `, ${modulosOmitidos} omitidos` : ''}`,
      variant: modulosFallidos > 0 ? 'destructive' : 'default',
    });

    router.refresh();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="gap-2"
          disabled={rutasSinModulos.length === 0}
        >
          <Zap className="h-4 w-4" />
          Crear Módulos en Masa
          <Badge variant="secondary" className="ml-2">
            {rutasSinModulos.length}
          </Badge>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] flex flex-col p-0" size="wide">
        <DialogHeader className="px-6 pt-6 pb-4 shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Crear Módulos en Masa ({selectedRutas.size} seleccionados)
          </DialogTitle>
          <DialogDescription>
            Selecciona los módulos que deseas crear. El orden se calculará automáticamente por categoría.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 pb-4 overflow-hidden" style={{ height: '100vh' }}>
          {!isLoading && logs.length === 0 ? (
            <div className="grid grid-cols-2 gap-4 h-full">
              {/* LADO IZQUIERDO: Selector de rutas */}
              <div className="border rounded-lg bg-muted/50 flex flex-col overflow-hidden h-full">
                <div className="flex items-center justify-between p-3 border-b bg-background shrink-0">
                  <p className="text-sm font-semibold">Rutas disponibles</p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={toggleAll}
                    className="text-xs h-7"
                  >
                    {selectedRutas.size === rutasSinModulos.length
                      ? 'Deseleccionar todo'
                      : 'Seleccionar todo'}
                  </Button>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <div className="p-3 space-y-2">
                    {rutasSinModulos.map((ruta) => {
                      const isSelected = selectedRutas.has(ruta.path);
                      
                      return (
                        <div
                          key={ruta.path}
                          className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors border ${
                            isSelected
                              ? 'bg-blue-50 border-blue-300'
                              : 'bg-background border-border hover:bg-accent'
                          }`}
                          onClick={() => toggleRuta(ruta.path)}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="cursor-pointer w-4 h-4 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium truncate">{ruta.name}</p>
                            <p className="text-[10px] text-muted-foreground font-mono truncate">{ruta.path}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* LADO DERECHO: Vista previa de seleccionados */}
              <div className="border rounded-lg bg-blue-50 flex flex-col overflow-hidden h-full">
                <div className="flex items-center justify-between p-3 border-b border-blue-200 bg-white shrink-0">
                  <p className="text-sm font-semibold text-blue-900">Módulos seleccionados</p>
                  <Badge variant="secondary" className="text-xs">
                    {selectedRutas.size}
                  </Badge>
                </div>
                
                {selectedRutas.size === 0 ? (
                  <div className="flex-1 flex items-center justify-center">
                    <p className="text-xs text-muted-foreground">Selecciona módulos de la izquierda</p>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto">
                    <div className="p-3 space-y-4">
                      {/* Agrupar por categoría */}
                      {Object.entries(
                        rutasConOrden.reduce((acc, item) => {
                          if (!acc[item.categoria]) {
                            acc[item.categoria] = [];
                          }
                          acc[item.categoria].push(item);
                          return acc;
                        }, {} as Record<string, typeof rutasConOrden>)
                      ).map(([categoria, items]) => (
                        <div key={categoria} className="space-y-2">
                          <div className="flex items-center gap-2 px-2">
                            <h4 className="text-xs font-bold text-blue-900">{categoria}</h4>
                            <Badge variant="secondary" className="text-[10px] py-0 h-5">
                              {items.length}
                            </Badge>
                          </div>
                          <div className="space-y-2 pl-2 border-l-2 border-blue-200">
                            {items.map((item) => {
                              const ruta = rutasSinModulos.find(r => r.path === item.path);
                              if (!ruta) return null;
                              
                              const codigoGenerado = generateCodeFromPath(item.path);
                              const codigoEditado = codigosEditados[item.path];
                              const codigoActual = codigoEditado || codigoGenerado;
                              const esCodigoLargo = codigoActual.length > 20;
                              
                              return (
                                <div
                                  key={item.path}
                                  className={`flex items-start gap-2 p-2 rounded bg-white border transition-colors group ${
                                    esCodigoLargo ? 'border-yellow-300 bg-yellow-50' : 'border-blue-200 hover:border-blue-300'
                                  }`}
                                >
                                  <div className="flex-1 min-w-0 space-y-1">
                                    <div className="flex items-center gap-2">
                                      <p className="text-xs font-semibold text-blue-900 truncate flex-1">{ruta.name}</p>
                                      <Badge variant="secondary" className="text-[10px] py-0 h-5 shrink-0">
                                        #{item.orden}
                                      </Badge>
                                    </div>
                                    <p className="text-[10px] text-muted-foreground font-mono truncate">{item.path}</p>
                                    
                                    {/* Código editable */}
                                    <div className="flex items-center gap-2 mt-1">
                                      {editandoCodigo === item.path ? (
                                        <>
                                          <Input
                                            value={codigoTemp}
                                            onChange={(e) => setCodigoTemp(e.target.value.toUpperCase())}
                                            className="h-6 text-[11px] font-mono flex-1"
                                            maxLength={20}
                                            placeholder="Código (máx 20 caracteres)"
                                            autoFocus
                                            onKeyDown={(e) => {
                                              if (e.key === 'Enter') {
                                                handleSaveCodigo(item.path);
                                              } else if (e.key === 'Escape') {
                                                handleCancelEdit();
                                              }
                                            }}
                                          />
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-6 px-1.5"
                                            onClick={() => handleSaveCodigo(item.path)}
                                          >
                                            <CheckCircle2 className="w-3 h-3" />
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-6 px-1.5"
                                            onClick={handleCancelEdit}
                                          >
                                            <X className="w-3 h-3" />
                                          </Button>
                                        </>
                                      ) : (
                                        <>
                                          <code className={`text-[11px] font-mono px-1.5 py-0.5 rounded flex-1 ${
                                            esCodigoLargo
                                              ? 'bg-yellow-100 text-yellow-900'
                                              : 'bg-slate-100 text-slate-700'
                                          }`}>
                                            {codigoActual}
                                            {esCodigoLargo && (
                                              <span className="ml-1 text-[10px] text-yellow-600">
                                                ({codigoActual.length}/20)
                                              </span>
                                            )}
                                          </code>
                                          <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-6 px-1.5 gap-1 text-[11px] opacity-0 group-hover:opacity-100"
                                            onClick={() => handleEditCodigo(item.path, codigoActual)}
                                          >
                                            <Edit2 className="w-3 h-3" />
                                          </Button>
                                        </>
                                      )}
                                    </div>
                                    
                                    {esCodigoLargo && (
                                      <p className="text-[10px] text-yellow-700 font-semibold">
                                        ⚠️ Código muy largo. Edítalo antes de crear.
                                      </p>
                                    )}
                                  </div>
                                  <button
                                    onClick={() => toggleRuta(item.path)}
                                    className="text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100 shrink-0"
                                    title="Remover"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Listado visual de módulos en creación */
            <div className="h-full border rounded-lg bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden flex flex-col">
              <div className="flex-1 overflow-y-auto p-4">
                {modulosCreacion.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-sm text-muted-foreground">Preparando módulos...</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {Object.entries(
                      modulosCreacion.reduce((acc, item) => {
                        if (!acc[item.categoria]) {
                          acc[item.categoria] = [];
                        }
                        acc[item.categoria].push(item);
                        return acc;
                      }, {} as Record<string, typeof modulosCreacion>)
                    ).map(([categoria, items]) => (
                      <div key={categoria} className="space-y-2">
                        <div className="px-2">
                          <h4 className="text-xs font-bold text-slate-700">{categoria}</h4>
                        </div>
                        <div className="space-y-2 pl-4 border-l-2 border-slate-200">
                          {items.map((modulo) => (
                            <div
                              key={modulo.id}
                              className={`flex items-start gap-3 p-3 rounded-lg border transition-all ${
                                modulo.estado === 'completado'
                                  ? 'bg-green-50 border-green-200'
                                  : modulo.estado === 'error'
                                  ? 'bg-red-50 border-red-200'
                                  : modulo.estado === 'procesando'
                                  ? 'bg-blue-50 border-blue-200'
                                  : modulo.estado === 'validacion'
                                  ? 'bg-yellow-50 border-yellow-300'
                                  : 'bg-white border-slate-200'
                              }`}
                            >
                              <div className="pt-0.5">
                                {modulo.estado === 'completado' && (
                                  <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                                )}
                                {modulo.estado === 'error' && (
                                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                                )}
                                {modulo.estado === 'procesando' && (
                                  <Clock className="w-5 h-5 text-blue-600 flex-shrink-0 animate-spin" />
                                )}
                                {modulo.estado === 'validacion' && (
                                  <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                                )}
                                {modulo.estado === 'pendiente' && (
                                  <div className="w-5 h-5 rounded-full border-2 border-slate-300 flex-shrink-0" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={`text-sm font-semibold truncate ${
                                  modulo.estado === 'completado' ? 'text-green-900' :
                                  modulo.estado === 'error' ? 'text-red-900' :
                                  modulo.estado === 'procesando' ? 'text-blue-900' :
                                  modulo.estado === 'validacion' ? 'text-yellow-900' :
                                  'text-slate-900'
                                }`}>
                                  {modulo.nombre}
                                </p>
                                <p className="text-[11px] text-muted-foreground font-mono truncate">
                                  {modulo.path}
                                </p>
                                
                                {/* Mostrar código */}
                                <div className="mt-2 flex items-center gap-2">
                                  {editandoCodigo === modulo.id ? (
                                    <>
                                      <Input
                                        value={codigoTemp}
                                        onChange={(e) => setCodigoTemp(e.target.value.toUpperCase())}
                                        className="h-7 text-xs font-mono flex-1"
                                        maxLength={20}
                                        placeholder="Código (máx 20 caracteres)"
                                        autoFocus
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') {
                                            handleSaveCodigo(modulo.id);
                                          } else if (e.key === 'Escape') {
                                            handleCancelEdit();
                                          }
                                        }}
                                      />
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-7 px-2"
                                        onClick={() => handleSaveCodigo(modulo.id)}
                                      >
                                        <CheckCircle2 className="w-3 h-3" />
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-7 px-2"
                                        onClick={handleCancelEdit}
                                      >
                                        <X className="w-3 h-3" />
                                      </Button>
                                    </>
                                  ) : (
                                    <>
                                      <code className={`text-xs font-mono px-2 py-1 rounded ${
                                        modulo.estado === 'validacion'
                                          ? 'bg-yellow-100 text-yellow-900'
                                          : 'bg-slate-100 text-slate-700'
                                      }`}>
                                        {modulo.codigoEditado || modulo.codigo}
                                        {modulo.estado === 'validacion' && (
                                          <span className="ml-1 text-[10px] text-yellow-600">
                                            ({(modulo.codigoEditado || modulo.codigo).length}/20)
                                          </span>
                                        )}
                                      </code>
                                      {modulo.estado === 'validacion' && (
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          className="h-7 px-2 gap-1 text-xs"
                                          onClick={() => handleEditCodigo(modulo.id)}
                                        >
                                          <Edit2 className="w-3 h-3" />
                                          Editar
                                        </Button>
                                      )}
                                    </>
                                  )}
                                </div>
                                
                                {modulo.mensaje && (
                                  <p className={`text-xs mt-1 ${
                                    modulo.estado === 'completado' ? 'text-green-700' :
                                    modulo.estado === 'error' ? 'text-red-700' :
                                    modulo.estado === 'validacion' ? 'text-yellow-700 font-semibold' :
                                    'text-slate-600'
                                  }`}>
                                    {modulo.mensaje}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div ref={scrollRef} />
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="px-6 py-4 border-t shrink-0 bg-background">
          <DialogClose asChild>
            <Button type="button" variant="outline" disabled={isLoading}>
              Cerrar
            </Button>
          </DialogClose>
          <Button
            onClick={handleBulkCreate}
            disabled={
              isLoading || 
              selectedRutas.size === 0 || 
              modulosCreacion.some(m => m.estado === 'validacion') ||
              (modulosCreacion.length === 0 && rutasSeleccionadas.some(r => {
                const codigo = codigosEditados[r.path] || generateCodeFromPath(r.path);
                return codigo.length > 20;
              }))
            }
            className="gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Procesando...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Crear {selectedRutas.size} Módulos
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};