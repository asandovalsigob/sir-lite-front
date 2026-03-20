"use client";

import { useState, useEffect } from "react";
import { Search, Loader2, CheckCircle2, Plus, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { IColor } from "@/interfaces/coloresVehicularInterface";
import { getColoresActivos, createColor } from "@/actions/coloresActions";
import { createColorSchema, validarColorNoDuplicado } from "@/schemas/coloresSchema";

const ITEMS_PER_PAGE = 8;

interface BuscadorColorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectColor: (color: IColor) => void;
  colorSeleccionado?: IColor;
}

export function BuscadorColorModal({
  open,
  onOpenChange,
  onSelectColor,
  colorSeleccionado,
}: BuscadorColorModalProps) {
  const [busqueda, setBusqueda] = useState("");
  const [colores, setColores] = useState<IColor[]>([]);
  const [resultados, setResultados] = useState<IColor[]>([]);
  const [isLoadingColores, setIsLoadingColores] = useState(false);
  const [modoCrearColor, setModoCrearColor] = useState(false);
  const [nombreColorNuevo, setNombreColorNuevo] = useState("");
  const [codigoHexNuevo, setCodigoHexNuevo] = useState("#000000");
  const [isCreatingColor, setIsCreatingColor] = useState(false);
  const [errorCrearColor, setErrorCrearColor] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Cargar colores al abrir el modal
  useEffect(() => {
    if (open && colores.length === 0) {
      cargarColores();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const cargarColores = async () => {
    setIsLoadingColores(true);
    try {
      const result = await getColoresActivos();
      if (result.error) {
        toast.error("Error al cargar colores: " + result.message);
        setColores([]);
      } else {
        setColores(result.data || []);
        setResultados(result.data || []);
      }
    } catch (error) {
      console.error("❌ Error cargando colores:", error);
      toast.error("Error al cargar colores");
      setColores([]);
    } finally {
      setIsLoadingColores(false);
    }
  };

  // Filtrar colores por nombre
  const buscarColores = () => {
    if (!busqueda.trim()) {
      setResultados(colores);
      setCurrentPage(1);
      return;
    }

    const termino = busqueda.trim().toLowerCase();
    const filtrados = colores.filter((c) =>
      c.nombre.toLowerCase().includes(termino) ||
      c.codigo.toLowerCase().includes(termino)
    );

    setResultados(filtrados);
    setCurrentPage(1);
  };

  // Ejecutar búsqueda cuando cambia el input
  useEffect(() => {
    buscarColores();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busqueda, colores]);

  // Calcular paginación
  const totalPages = Math.ceil(resultados.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const coloresPaginados = resultados.slice(startIndex, endIndex);

  const handleSelectColor = (color: IColor) => {
    onSelectColor(color);
    onOpenChange(false);
    setBusqueda("");
    setResultados([]);
    setModoCrearColor(false);
    setNombreColorNuevo("");
    setCodigoHexNuevo("#000000");
    setCurrentPage(1);
  };

  const handleCrearColor = async () => {
    setErrorCrearColor(null);

    // Validar con Zod
    const validacion = createColorSchema.safeParse({
      nombre: nombreColorNuevo,
      codigoHex: codigoHexNuevo,
    });
    if (!validacion.success) {
      const primerError = validacion.error.issues[0]?.message || "Error en validación";
      setErrorCrearColor(primerError);
      return;
    }

    const nombreTrimmed = validacion.data.nombre.trim();
    const hexTrimmed = validacion.data.codigoHex.trim();

    // Validar no duplicados
    if (!validarColorNoDuplicado(nombreTrimmed, colores)) {
      setErrorCrearColor(
        "Ya existe un color con ese nombre (se valida sin considerar mayúsculas)"
      );
      return;
    }

    setIsCreatingColor(true);
    try {
      // Generar código: nombre en mayúsculas, sin espacios
      const codigo = nombreTrimmed.toUpperCase().replace(/\s+/g, "_");

      const result = await createColor({
        nombre: nombreTrimmed,
        codigo: codigo,
        codigoHex: hexTrimmed,
        activo: true,
      });

      if (result.error) {
        if (
          result.message?.toLowerCase().includes("duplicado") ||
          result.message?.toLowerCase().includes("unique")
        ) {
          setErrorCrearColor(
            "Ya existe un color con ese nombre o código en la base de datos"
          );
        } else {
          setErrorCrearColor(result.message || "Error al crear color");
        }
      } else if (result.data) {
        toast.success("Color creado correctamente: " + result.data.nombre);
        
        const coloresActualizados = [...colores, result.data];
        setColores(coloresActualizados);
        setResultados(coloresActualizados);

        handleSelectColor(result.data);
      }
    } catch (error) {
      console.error("❌ Error creando color:", error);
      setErrorCrearColor("Error inesperado al crear color");
    } finally {
      setIsCreatingColor(false);
    }
  };

  const handleCancelarCrearColor = () => {
    setModoCrearColor(false);
    setNombreColorNuevo("");
    setCodigoHexNuevo("#000000");
    setErrorCrearColor(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Seleccionar Color de Vehículo</DialogTitle>
          <DialogDescription>
            Busca un color registrado o crea uno nuevo
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 flex-1 overflow-hidden flex flex-col">
          {!modoCrearColor ? (
            <>
              {/* Buscador */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar por nombre o código (ej: Rojo, AZUL)"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className="pl-10"
                    disabled={isLoadingColores}
                  />
                </div>
              </div>

              {/* Color seleccionado actualmente - Compacto */}
              {colorSeleccionado && (
                <Card className="p-2 bg-emerald-50 dark:bg-emerald-950/20 border-2 border-emerald-200 dark:border-emerald-800">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className="h-4 w-4 rounded border border-gray-300"
                          style={{ backgroundColor: colorSeleccionado.codigoHex }}
                          title={colorSeleccionado.codigoHex}
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">{colorSeleccionado.nombre}</p>
                          <p className="text-xs text-muted-foreground">{colorSeleccionado.codigoHex}</p>
                        </div>
                      </div>
                    </div>
                    <Badge variant="default" className="bg-emerald-600 text-xs flex-shrink-0">
                      Seleccionado
                    </Badge>
                  </div>
                </Card>
              )}

              {/* Resultados de búsqueda - Grid compacto */}
              <div className="overflow-y-auto flex-1 space-y-2">
                {isLoadingColores ? (
                  <div className="text-center py-6">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">Cargando colores...</p>
                  </div>
                ) : coloresPaginados.length > 0 ? (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {coloresPaginados.map((color) => {
                        const isSelected = colorSeleccionado?.idColor === color.idColor;
                        return (
                          <Card
                            key={color.idColor}
                            className={`p-3 cursor-pointer transition-all text-center hover:shadow-md hover:border-primary/50 ${
                              isSelected
                                ? "border-primary bg-primary/5"
                                : "hover:bg-muted/50"
                            }`}
                            onClick={() => handleSelectColor(color)}
                          >
                            <div className="space-y-2">
                              <div className="flex justify-center">
                                <div
                                  className="h-8 w-8 rounded border-2 border-gray-300 shadow-sm"
                                  style={{ backgroundColor: color.codigoHex }}
                                  title={color.codigoHex}
                                />
                              </div>
                              <div className="space-y-1">
                                <div className="flex items-center justify-center gap-1">
                                  {isSelected && (
                                    <CheckCircle2 className="h-3 w-3 text-primary flex-shrink-0" />
                                  )}
                                  <p className="font-medium text-xs line-clamp-2">{color.nombre}</p>
                                </div>
                                <p className="text-xs text-muted-foreground">{color.codigoHex}</p>
                              </div>
                            </div>
                          </Card>
                        );
                      })}
                    </div>

                    {/* Información de paginación */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-between pt-2 border-t">
                        <p className="text-xs text-muted-foreground">
                          {startIndex + 1}-{Math.min(endIndex, resultados.length)} de {resultados.length}
                        </p>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            className="h-7 w-7 p-0"
                          >
                            <ChevronLeft className="h-3 w-3" />
                          </Button>
                          <span className="text-xs text-muted-foreground self-center px-2">
                            {currentPage} / {totalPages}
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                            className="h-7 w-7 p-0"
                          >
                            <ChevronRight className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                ) : busqueda ? (
                  <div className="text-center py-6 text-muted-foreground space-y-2">
                    <p className="text-sm">No se encontraron colores</p>
                    <p className="text-xs">Intente con otros términos de búsqueda</p>
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground space-y-2">
                    <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Escriba en el buscador para filtrar colores</p>
                    <p className="text-xs">O cree un color nuevo abajo</p>
                  </div>
                )}
              </div>

              {/* Botón crear color nuevo */}
              <div className="flex gap-2 pt-2 border-t">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full text-sm h-8"
                  onClick={() => setModoCrearColor(true)}
                >
                  <Plus className="h-3.5 w-3.5 mr-1.5" />
                  Crear Nuevo Color
                </Button>
              </div>
            </>
          ) : (
            /* MODO CREAR COLOR */
            <div className="space-y-3">
              <Alert className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800 py-2">
                <AlertCircle className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <AlertDescription className="text-xs text-blue-900 dark:text-blue-100 ml-2">
                  Complete los datos para registrar un nuevo color de vehículo
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <label className="text-xs font-medium">Nombre del Color *</label>
                <Input
                  placeholder="Ingrese el nombre del color (ej: Rojo Intenso, Azul Cielo)"
                  value={nombreColorNuevo}
                  onChange={(e) => {
                    setNombreColorNuevo(e.target.value);
                    setErrorCrearColor(null);
                  }}
                  disabled={isCreatingColor}
                  className="text-sm h-8"
                />
                <p className="text-xs text-muted-foreground">
                  El código se generará automáticamente en mayúsculas
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium">Código Hexadecimal *</label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Input
                      placeholder="#RRGGBB (ej: #FF0000)"
                      value={codigoHexNuevo}
                      onChange={(e) => {
                        setCodigoHexNuevo(e.target.value.toUpperCase());
                        setErrorCrearColor(null);
                      }}
                      disabled={isCreatingColor}
                      className="text-sm h-8 font-mono"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    {/* <div
                      className="h-8 w-8 rounded border-2 border-gray-300 shadow-sm"
                      style={{ backgroundColor: codigoHexNuevo }}
                      title={codigoHexNuevo}
                    /> */}
                    <input
                      type="color"
                      value={codigoHexNuevo}
                      onChange={(e) => setCodigoHexNuevo(e.target.value.toUpperCase())}
                      disabled={isCreatingColor}
                      className="h-8 w-8 cursor-pointer rounded"
                      title="Selector de color"
                    />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Formato: #RRGGBB (ej: #FF0000 para rojo puro)
                </p>
              </div>

              {/* Error message */}
              {errorCrearColor && (
                <Alert variant="destructive" className="py-2">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <AlertDescription className="text-xs ml-2">{errorCrearColor}</AlertDescription>
                </Alert>
              )}

              {/* Botones de acción */}
              <div className="flex gap-2 justify-end pt-2 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancelarCrearColor}
                  disabled={isCreatingColor}
                  className="text-xs h-8"
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  onClick={handleCrearColor}
                  disabled={
                    isCreatingColor ||
                    nombreColorNuevo.trim().length === 0
                  }
                  className="bg-green-600 hover:bg-green-700 text-xs h-8"
                >
                  {isCreatingColor ? (
                    <>
                      <Loader2 className="h-3 w-3 mr-1.5 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Plus className="h-3 w-3 mr-1.5" />
                      Guardar Color
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
