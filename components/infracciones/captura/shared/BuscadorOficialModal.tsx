"use client";

import { useState, useEffect } from "react";
import { Search, Loader2, CheckCircle2, User, Hash, ChevronLeft, ChevronRight } from "lucide-react";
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
import { Oficial } from "@/interfaces/infraccionInterfaces";
import { IGetOficialResponse } from "@/interfaces/vehicular/oficialesInterface";
import { getOficialesByNombre, getOficialesByNumeroOficial, getOficialesPaginado } from "@/actions/oficialesActions";

interface BuscadorOficialModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectOficial: (oficial: Oficial) => void;
  oficialSeleccionado?: Oficial;
}

// Utilidades: mapear respuesta del API a la interfaz `Oficial`
const mapApiToOficial = (item: IGetOficialResponse): Oficial => ({
  idOficial: item.idOficial,
  numeroPlaca: item.numeroOficial || "",
  nombre: item.nombre,
  apellidoPaterno: item.apellidoPaterno,
  apellidoMaterno: item.apellidoMaterno || "",
  activo: item.activo,
});

export function BuscadorOficialModal({
  open,
  onOpenChange,
  onSelectOficial,
  oficialSeleccionado,
}: BuscadorOficialModalProps) {
  const [busqueda, setBusqueda] = useState("");
  const [resultados, setResultados] = useState<Oficial[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [cargandoInicial, setCargandoInicial] = useState(false);
  // Modo de búsqueda: 'nombre' o 'numero' (número de placa / número de oficial)
  const [oficialSearchMode, setOficialSearchMode] = useState<"nombre" | "numeroOficial">("nombre");
  
  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 10;

  // Cargar datos iniciales al abrir el modal
  useEffect(() => {
    if (open) {
      // Solo cargar si no hay resultados y no hay búsqueda activa
      if (resultados.length === 0 && !busqueda) {
        cargarOficialesInicial();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const cargarOficialesInicial = async () => {
    setCargandoInicial(true);
    try {
      const res = await getOficialesPaginado(1, pageSize);
      if (res) {
        const oficiales = res.data.map(mapApiToOficial).filter(o => o.activo);
        setResultados(oficiales);
        setTotalItems(oficiales.length);
        setCurrentPage(1);
        console.log("✅ Oficiales activos cargados:", oficiales.length);
      }
    } catch (error) {
      console.error("❌ Error cargando oficiales iniciales:", error);
      setResultados([]);
    } finally {
      setCargandoInicial(false);
    }
  };

  const buscarOficiales = async () => {
    if (busqueda.trim().length < 2) {
      return;
    }

    setIsSearching(true);
    try {
      let res;
      
      // Usar la API correspondiente según el modo de búsqueda
      if (oficialSearchMode === "nombre") {
        res = await getOficialesByNombre(busqueda);
      } else {
        // numeroOficial
        res = await getOficialesByNumeroOficial(busqueda);
      }
      
      if (!res) {
        // En caso de error, vaciar resultados y quitar loading
        console.error("❌ Error al obtener oficiales:", res);
        setResultados([]);
        setTotalItems(0);
      } else {
        // La API devuelve un objeto con { data: IGetOficialResponse[], meta: {...} }
        const apiResponse = res as unknown as { data: IGetOficialResponse[] };
        const oficiales = (apiResponse.data || []).map(mapApiToOficial).filter(o => o.activo);
        setResultados(oficiales);
        setTotalItems(oficiales.length);
        setCurrentPage(1);
        console.log(`✅ Búsqueda realizada: ${oficiales.length} resultado(s)`);
      }
    } catch (err) {
      console.error("❌ Error buscando oficiales:", err);
      setResultados([]);
      setTotalItems(0);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectOficial = (oficial: Oficial) => {
    onSelectOficial(oficial);
    onOpenChange(false);
    // Limpiar búsqueda
    setBusqueda("");
    setResultados([]);
    setCurrentPage(1);
  };

  const getNombreCompleto = (oficial: Oficial) => {
    return `${oficial.nombre} ${oficial.apellidoPaterno} ${oficial.apellidoMaterno}`;
  };

  const handlePreviousPage = async () => {
    if (currentPage > 1) {
      const newPage = currentPage - 1;
      setCurrentPage(newPage);
      
      if (!busqueda) {
        // Cargar más datos si no hay búsqueda
        setIsSearching(true);
        try {
          const res = await getOficialesPaginado(newPage, pageSize);
          if (res) {
            const oficiales = res.data.map(mapApiToOficial).filter(o => o.activo);
            setResultados(oficiales);
          }
        } catch (error) {
          console.error("❌ Error cargando página anterior:", error);
        } finally {
          setIsSearching(false);
        }
      }
    }
  };

  const handleNextPage = async () => {
    const maxPage = Math.ceil(totalItems / pageSize);
    if (currentPage < maxPage) {
      const newPage = currentPage + 1;
      setCurrentPage(newPage);
      
      if (!busqueda) {
        // Cargar más datos si no hay búsqueda
        setIsSearching(true);
        try {
          const res = await getOficialesPaginado(newPage, pageSize);
          if (res) {
            const oficiales = res.data.map(mapApiToOficial).filter(o => o.activo);
            setResultados(oficiales);
          }
        } catch (error) {
          console.error("❌ Error cargando siguiente página:", error);
        } finally {
          setIsSearching(false);
        }
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Buscar Oficial</DialogTitle>
          <DialogDescription>
            {oficialSearchMode === "numeroOficial" ? "Busque por número de placa o ID de oficial" : "Busque por nombre o apellidos"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          {/* Selector de modo de búsqueda */}
          <div className="flex items-center gap-2">
            <div className="text-xs text-muted-foreground">Buscar por:</div>
            <div className="flex gap-2">
              <Button size="sm" variant={oficialSearchMode === "nombre" ? "default" : "outline"} onClick={() => setOficialSearchMode("nombre")}>
                <User className="h-4 w-4 mr-2" />
                Nombre
              </Button>
              <Button size="sm" variant={oficialSearchMode === "numeroOficial" ? "default" : "outline"} onClick={() => setOficialSearchMode("numeroOficial")}>
                <Hash className="h-4 w-4 mr-2" />
                N° Oficial / Placa
              </Button>
            </div>
          </div>

          {/* Campo de búsqueda */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={oficialSearchMode === "numeroOficial" ? "Ingresa el número de oficial" : "Ingresa el nombre del oficial"}
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && busqueda.trim().length >= 2 && !isSearching) {
                    buscarOficiales();
                  }
                }}
                className="pl-10"
              />
            </div>
            <Button
              onClick={buscarOficiales}
              disabled={isSearching || busqueda.trim().length < 2}
            >
              {isSearching ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Buscando...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Buscar
                </>
              )}
            </Button>
          </div>

          {/* Oficial seleccionado actualmente */}
          {oficialSeleccionado && (
            <Card className="p-4 bg-primary/5 border-primary/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">
                      {getNombreCompleto(oficialSeleccionado)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Placa: {oficialSeleccionado.numeroPlaca}
                    </p>
                  </div>
                </div>
                <Badge variant="default">Seleccionado</Badge>
              </div>
            </Card>
          )}

          {/* Resultados de búsqueda o lista inicial */}
          {cargandoInicial ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Cargando oficiales...</p>
              </div>
            </div>
          ) : (
            <>
              <div className="overflow-y-auto space-y-2 flex-1">
                {resultados.length > 0 ? (
                  <>
                    <p className="text-sm text-muted-foreground mb-2">
                      {resultados.length} resultado(s) encontrado(s)
                    </p>
                    {resultados.map((oficial) => {
                      const isSelected = oficialSeleccionado?.idOficial === oficial.idOficial;
                      return (
                        <Card
                          key={oficial.idOficial}
                          className={`p-4 cursor-pointer transition-all hover:shadow-md hover:border-primary/50 ${isSelected ? "border-primary bg-primary/5" : ""
                            }`}
                          onClick={() => handleSelectOficial(oficial)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <p className="font-medium">{getNombreCompleto(oficial)}</p>
                                {isSelected && (
                                  <CheckCircle2 className="h-4 w-4 text-primary" />
                                )}
                              </div>
                              <div className="flex gap-3 text-sm text-muted-foreground">
                                <span>Placa: {oficial.numeroPlaca}</span>
                              </div>
                            </div>
                            <Badge variant="default">
                              Activo
                            </Badge>
                          </div>
                        </Card>
                      );
                    })}
                  </>
                ) : busqueda && !isSearching ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No se encontraron resultados</p>
                    <p className="text-sm mt-1">Intente con otros términos de búsqueda</p>
                  </div>
                ) : !busqueda ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Search className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Ingrese al menos 2 caracteres para buscar</p>
                  </div>
                ) : null}
              </div>

              {/* Paginación - solo mostrar si no hay búsqueda activa */}
              {!busqueda && totalItems > pageSize && (
                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="text-sm text-muted-foreground">
                    Página {currentPage} de {Math.ceil(totalItems / pageSize)} ({totalItems} total)
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handlePreviousPage}
                      disabled={currentPage === 1 || isSearching}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleNextPage}
                      disabled={currentPage >= Math.ceil(totalItems / pageSize) || isSearching}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
