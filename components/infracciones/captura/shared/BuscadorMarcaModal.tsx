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
import { IMarca } from "@/interfaces/marcasVehicularInterface";
import { getMarcasActivas, createMarca } from "@/actions/marcasActions";
import { createMarcaSchema, validarMarcaNoDuplicada } from "@/schemas/marcasSchema";

const ITEMS_PER_PAGE = 8;

interface BuscadorMarcaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectMarca: (marca: IMarca) => void;
  marcaSeleccionada?: IMarca;
  initialSearchText?: string;
}

export function BuscadorMarcaModal({
  open,
  onOpenChange,
  onSelectMarca,
  marcaSeleccionada,
  initialSearchText = "",
}: BuscadorMarcaModalProps) {
  const [busqueda, setBusqueda] = useState("");
  const [marcas, setMarcas] = useState<IMarca[]>([]);
  const [resultados, setResultados] = useState<IMarca[]>([]);
  const [isLoadingMarcas, setIsLoadingMarcas] = useState(false);
  const [modoCrearMarca, setModoCrearMarca] = useState(false);
  const [nombreMarcaNueva, setNombreMarcaNueva] = useState("");
  const [isCreatingMarca, setIsCreatingMarca] = useState(false);
  const [errorCrearMarca, setErrorCrearMarca] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Cargar marcas al abrir el modal
  useEffect(() => {
    if (open && marcas.length === 0) {
      cargarMarcas();
    }
    
    // Establecer texto de búsqueda inicial si existe
    if (open && initialSearchText) {
      setBusqueda(initialSearchText);
    } else if (!open) {
      setBusqueda("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialSearchText]);

  const cargarMarcas = async () => {
    setIsLoadingMarcas(true);
    try {
      const result = await getMarcasActivas();
      if (result.error) {
        toast.error("Error al cargar marcas: " + result.message);
        setMarcas([]);
      } else {
        setMarcas(result.data || []);
        // Mostrar todas las marcas inicialmente
        setResultados(result.data || []);
      }
    } catch (error) {
      console.error("❌ Error cargando marcas:", error);
      toast.error("Error al cargar marcas");
      setMarcas([]);
    } finally {
      setIsLoadingMarcas(false);
    }
  };

  // Filtrar marcas por nombre (búsqueda local)
  const buscarMarcas = () => {
    if (!busqueda.trim()) {
      setResultados(marcas);
      setCurrentPage(1);
      return;
    }

    const termino = busqueda.trim().toLowerCase();
    const filtrados = marcas.filter((m) =>
      m.nombre.toLowerCase().includes(termino) ||
      m.codigo.toLowerCase().includes(termino)
    );

    setResultados(filtrados);
    setCurrentPage(1);
  };

  // Ejecutar búsqueda cuando cambia el input
  useEffect(() => {
    buscarMarcas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busqueda, marcas]);

  // Calcular paginación
  const totalPages = Math.ceil(resultados.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const marcasPaginadas = resultados.slice(startIndex, endIndex);

  const handleSelectMarca = (marca: IMarca) => {
    onSelectMarca(marca);
    onOpenChange(false);
    // Limpiar búsqueda
    setBusqueda("");
    setResultados([]);
    setModoCrearMarca(false);
    setNombreMarcaNueva("");
    setCurrentPage(1);
  };

  const handleCrearMarca = async () => {
    setErrorCrearMarca(null);

    // Validar con Zod
    const validacion = createMarcaSchema.safeParse({ nombre: nombreMarcaNueva });
    if (!validacion.success) {
      const primerError = validacion.error.issues[0]?.message || "Error en validación";
      setErrorCrearMarca(primerError);
      return;
    }

    const nombreTrimmed = validacion.data.nombre.trim();

    // Validar no duplicados (case-insensitive)
    if (!validarMarcaNoDuplicada(nombreTrimmed, marcas)) {
      setErrorCrearMarca(
        "Ya existe una marca con ese nombre (se valida sin considerar mayúsculas)"
      );
      return;
    }

    setIsCreatingMarca(true);
    try {
      // Generar código: nombre en mayúsculas, sin espacios
      const codigo = nombreTrimmed.toUpperCase().replace(/\s+/g, "_");

      const result = await createMarca({
        nombre: nombreTrimmed,
        codigo: codigo,
        activo: true,
      });

      if (result.error) {
        // Si el error menciona duplicado, usar ese mensaje, sino usar el genérico
        if (
          result.message?.toLowerCase().includes("duplicado") ||
          result.message?.toLowerCase().includes("unique")
        ) {
          setErrorCrearMarca(
            "Ya existe una marca con ese nombre o código en la base de datos"
          );
        } else {
          setErrorCrearMarca(result.message || "Error al crear marca");
        }
      } else if (result.data) {
        toast.success("Marca creada correctamente: " + result.data.nombre);
        
        // Agregar la nueva marca a la lista local
        const marcasActualizadas = [...marcas, result.data];
        setMarcas(marcasActualizadas);
        setResultados(marcasActualizadas);

        // Seleccionar automáticamente la marca creada
        handleSelectMarca(result.data);
      }
    } catch (error) {
      console.error("❌ Error creando marca:", error);
      setErrorCrearMarca("Error inesperado al crear marca");
    } finally {
      setIsCreatingMarca(false);
    }
  };

  const handleCancelarCrearMarca = () => {
    setModoCrearMarca(false);
    setNombreMarcaNueva("");
    setErrorCrearMarca(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Seleccionar Marca de Vehículo</DialogTitle>
          <DialogDescription>
            Busca una marca registrada o crea una nueva
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 flex-1 overflow-hidden flex flex-col">
          {!modoCrearMarca ? (
            <>
              {/* Buscador */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar por nombre o código (ej: Ford, NISSAN)"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className="pl-10"
                    disabled={isLoadingMarcas}
                  />
                </div>
              </div>

              {/* Marca seleccionada actualmente - Compacta */}
              {marcaSeleccionada && (
                <Card className="p-2 bg-emerald-50 dark:bg-emerald-950/20 border-2 border-emerald-200 dark:border-emerald-800">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{marcaSeleccionada.nombre}</p>
                        <p className="text-xs text-muted-foreground">{marcaSeleccionada.codigo}</p>
                      </div>
                    </div>
                    <Badge variant="default" className="bg-emerald-600 text-xs flex-shrink-0">
                      Seleccionada
                    </Badge>
                  </div>
                </Card>
              )}

              {/* Resultados de búsqueda - Grid compacto */}
              <div className="overflow-y-auto flex-1 space-y-2">
                {isLoadingMarcas ? (
                  <div className="text-center py-6">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">Cargando marcas...</p>
                  </div>
                ) : marcasPaginadas.length > 0 ? (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {marcasPaginadas.map((marca) => {
                        const isSelected = marcaSeleccionada?.idMarca === marca.idMarca;
                        return (
                          <Card
                            key={marca.idMarca}
                            className={`p-2 cursor-pointer transition-all text-center hover:shadow-md hover:border-primary/50 ${
                              isSelected
                                ? "border-primary bg-primary/5"
                                : "hover:bg-muted/50"
                            }`}
                            onClick={() => handleSelectMarca(marca)}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-center gap-1">
                                {isSelected && (
                                  <CheckCircle2 className="h-3 w-3 text-primary flex-shrink-0" />
                                )}
                                <p className="font-medium text-xs line-clamp-2">{marca.nombre}</p>
                              </div>
                              <p className="text-xs text-muted-foreground">{marca.codigo}</p>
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
                    <p className="text-sm">No se encontraron marcas</p>
                    <p className="text-xs">Intente con otros términos de búsqueda</p>
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground space-y-2">
                    <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Escriba en el buscador para filtrar marcas</p>
                    <p className="text-xs">O cree una marca nueva abajo</p>
                  </div>
                )}
              </div>

              {/* Botón crear marca nueva */}
              <div className="flex gap-2 pt-2 border-t">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full text-sm h-8"
                  onClick={() => setModoCrearMarca(true)}
                >
                  <Plus className="h-3.5 w-3.5 mr-1.5" />
                  Crear Nueva Marca
                </Button>
              </div>
            </>
          ) : (
            /* MODO CREAR MARCA */
            <div className="space-y-3">
              <Alert className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800 py-2">
                <AlertCircle className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <AlertDescription className="text-xs text-blue-900 dark:text-blue-100 ml-2">
                  Complete los datos para registrar una nueva marca de vehículo
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <label className="text-xs font-medium">Nombre de la Marca *</label>
                <Input
                  placeholder="Ingrese el nombre de la marca (ej: Ford, Nissan, Toyota)"
                  value={nombreMarcaNueva}
                  onChange={(e) => {
                    setNombreMarcaNueva(e.target.value);
                    setErrorCrearMarca(null);
                  }}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      nombreMarcaNueva.trim().length > 0 &&
                      !isCreatingMarca
                    ) {
                      handleCrearMarca();
                    }
                  }}
                  disabled={isCreatingMarca}
                  className="text-sm h-8"
                />
                <p className="text-xs text-muted-foreground">
                  El código se generará automáticamente en mayúsculas
                </p>
              </div>

              {/* Error message */}
              {errorCrearMarca && (
                <Alert variant="destructive" className="py-2">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <AlertDescription className="text-xs ml-2">{errorCrearMarca}</AlertDescription>
                </Alert>
              )}

              {/* Botones de acción */}
              <div className="flex gap-2 justify-end pt-2 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancelarCrearMarca}
                  disabled={isCreatingMarca}
                  className="text-xs h-8"
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  onClick={handleCrearMarca}
                  disabled={
                    isCreatingMarca ||
                    nombreMarcaNueva.trim().length === 0
                  }
                  className="bg-green-600 hover:bg-green-700 text-xs h-8"
                >
                  {isCreatingMarca ? (
                    <>
                      <Loader2 className="h-3 w-3 mr-1.5 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Plus className="h-3 w-3 mr-1.5" />
                      Guardar Marca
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
