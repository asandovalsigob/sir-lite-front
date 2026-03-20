"use client";

import { useState, useEffect } from "react";
import { Search, Loader2, CheckCircle2, Car, Tag, Hash, ChevronLeft, ChevronRight } from "lucide-react";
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
import { Patrulla } from "@/interfaces/infraccionInterfaces";
import { IGetPatrullaResponse } from "@/interfaces/vehicular/patrullasInterface";
import { getPatrullasByPlacas, getOficialesByNumeroPatrulla, getPatrullasPaginado } from "@/actions/patrullasActions";

interface BuscadorPatrullaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectPatrulla: (patrulla: Patrulla) => void;
  patrullaSeleccionada?: Patrulla;
}

// Mapear respuesta del API a la interfaz `Patrulla`
const mapApiToPatrulla = (item: IGetPatrullaResponse): Patrulla => {
  // Parsear "Ford Explorer 2023" -> marca: "Ford", modelo: "Explorer", anio: 2023
  const partes = item.modelo.split(" ");
  const marca = item.marca || partes[0] || "";
  const modeloNombre = partes.slice(0, -1).join(" ") || "";
  const anio = partes.length > 0 ? parseInt(partes[partes.length - 1], 10) : new Date(item.fechaCreacion).getFullYear();

  return {
    idPatrulla: item.idPatrulla,
    numeroEconomico: item.numeroPatrulla,
    placas: item.placas,
    marca: marca,
    modelo: modeloNombre,
    anio: anio || new Date(item.fechaCreacion).getFullYear(),
    activo: item.activo,
  };
};

export function BuscadorPatrullaModal({
  open,
  onOpenChange,
  onSelectPatrulla,
  patrullaSeleccionada,
}: BuscadorPatrullaModalProps) {
  const [busqueda, setBusqueda] = useState("");
  const [resultados, setResultados] = useState<Patrulla[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [cargandoInicial, setCargandoInicial] = useState(false);
  // Modo de búsqueda: 'placa' o 'unidad' (número económico)
  const [patrullaSearchMode, setPatrullaSearchMode] = useState<"placa" | "unidad">("placa");
  
  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 10;

  // Cargar datos iniciales al abrir el modal
  useEffect(() => {
    if (open) {
      // Solo cargar si no hay resultados y no hay búsqueda activa
      if (resultados.length === 0 && !busqueda) {
        cargarPatrullasInicial();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const cargarPatrullasInicial = async () => {
    setCargandoInicial(true);
    try {
      const res = await getPatrullasPaginado(1, pageSize);
      if (res && !res.error && res.data) {
        const patrullas = res.data.map(mapApiToPatrulla).filter(p => p.activo);
        setResultados(patrullas);
        setTotalItems(res.total || 0);
        setCurrentPage(1);
        console.log("✅ Patrullas iniciales cargadas:", patrullas.length);
      }
    } catch (error) {
      console.error("❌ Error cargando patrullas iniciales:", error);
      setResultados([]);
    } finally {
      setCargandoInicial(false);
    }
  };

  const buscarPatrullas = async () => {
    if (busqueda.trim().length < 2) {
      return;
    }

    setIsSearching(true);

    try {
      let res;
      if (patrullaSearchMode === "placa") {
        res = await getPatrullasByPlacas(busqueda);
      } else {
        // unidad
        res = await getOficialesByNumeroPatrulla(busqueda);
      }
      if (!res) {
        console.error("❌ Error al obtener patrullas:", res);
        setResultados([]);
        setTotalItems(0);
      } else {
        // La API retorna { data: IGetPatrullaResponse[], total, page, pageSize, totalPages }
        const apiResponse = res as unknown as { data: IGetPatrullaResponse[] };
        const items = apiResponse.data || [];

        const patrullas = items.map(mapApiToPatrulla).filter(p => p.activo);
        setResultados(patrullas);
        setTotalItems(patrullas.length);
        setCurrentPage(1);
        console.log(`✅ Búsqueda realizada: ${patrullas.length} resultado(s)`);
      }
    } catch (error) {
      console.error("❌ Error buscando patrullas:", error);
      setResultados([]);
      setTotalItems(0);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectPatrulla = (patrulla: Patrulla) => {
    onSelectPatrulla(patrulla);
    onOpenChange(false);
    // Limpiar búsqueda
    setBusqueda("");
    setResultados([]);
    setCurrentPage(1);
  };

  const handlePreviousPage = async () => {
    if (currentPage > 1) {
      const newPage = currentPage - 1;
      setCurrentPage(newPage);
      
      if (!busqueda) {
        // Cargar más datos si no hay búsqueda
        setIsSearching(true);
        try {
          const res = await getPatrullasPaginado(newPage, pageSize);
          if (res && !res.error && res.data) {
            const patrullas = res.data.map(mapApiToPatrulla).filter(p => p.activo);
            setResultados(patrullas);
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
          const res = await getPatrullasPaginado(newPage, pageSize);
          if (res && !res.error && res.data) {
            const patrullas = res.data.map(mapApiToPatrulla).filter(p => p.activo);
            setResultados(patrullas);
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
      <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Buscar Patrulla</DialogTitle>
          <DialogDescription>
            {patrullaSearchMode === "unidad"
              ? "Busque por número de unidad (número económico) o ID"
              : "Busque por placa, marca o modelo"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          {/* Selector de modo de búsqueda */}
          <div className="flex items-center gap-2">
            <div className="text-xs text-muted-foreground">Buscar por:</div>
            <div className="flex gap-2">
              <Button size="sm" variant={patrullaSearchMode === "placa" ? "default" : "outline"} onClick={() => setPatrullaSearchMode("placa")}>
                <Tag className="h-4 w-4 mr-2" />
                Placa
              </Button>
              <Button size="sm" variant={patrullaSearchMode === "unidad" ? "default" : "outline"} onClick={() => setPatrullaSearchMode("unidad")}>
                <Hash className="h-4 w-4 mr-2" />
                N° Unidad
              </Button>
            </div>
          </div>

          {/* Campo de búsqueda */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={patrullaSearchMode === "unidad" ? "Ingrese número de unidad" : "Ingrese placa"}
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && busqueda.trim().length >= 2 && !isSearching) {
                    buscarPatrullas();
                  }
                }}
                className="pl-10"
              />
            </div>
            <Button
              onClick={buscarPatrullas}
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

          {/* Patrulla seleccionada actualmente */}
          {patrullaSeleccionada && (
            <Card className="p-4 bg-primary/5 border-primary/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">
                      {patrullaSeleccionada.numeroEconomico} - {patrullaSeleccionada.marca}{" "}
                      {patrullaSeleccionada.modelo}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Placas: {patrullaSeleccionada.placas}
                    </p>
                  </div>
                </div>
                <Badge variant="default">Seleccionada</Badge>
              </div>
            </Card>
          )}

          {/* Resultados de búsqueda o lista inicial */}
          {cargandoInicial ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Cargando patrullas...</p>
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
                    {resultados.map((patrulla) => {
                      const isSelected = patrullaSeleccionada?.idPatrulla === patrulla.idPatrulla;
                      return (
                        <Card
                          key={patrulla.idPatrulla}
                          className={`p-4 cursor-pointer transition-all hover:shadow-md hover:border-primary/50 ${isSelected ? "border-primary bg-primary/5" : ""
                            }`}
                          onClick={() => handleSelectPatrulla(patrulla)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 flex-1">
                              <Car className="h-8 w-8 text-muted-foreground" />
                              <div className="space-y-1 flex-1">
                                <div className="flex items-center gap-2">
                                  <p className="font-medium">
                                    {patrulla.numeroEconomico} - {patrulla.marca} {patrulla.modelo}
                                  </p>
                                  {isSelected && (
                                    <CheckCircle2 className="h-4 w-4 text-primary" />
                                  )}
                                </div>
                                <div className="flex gap-3 text-sm text-muted-foreground">
                                  <span>Placas: {patrulla.placas}</span>
                                  <span>•</span>
                                  <span>Año: {patrulla.anio}</span>
                                </div>
                              </div>
                            </div>
                            <Badge variant={patrulla.activo ? "default" : "secondary"}>
                              Activa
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
                    <Car className="h-12 w-12 mx-auto mb-3 opacity-50" />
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
