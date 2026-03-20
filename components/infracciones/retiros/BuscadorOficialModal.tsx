"use client";

import { useState, useEffect } from "react";
import { Search, Loader2, CheckCircle2, User, Hash } from "lucide-react";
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
import { IGetOficialResponse } from "@/interfaces/vehicular/oficialesInterface";
import { getOficialesByNombre, getOficialesByNumeroOficial, getOficialesPaginado } from "@/actions/oficialesActions";

export interface OficialSeleccionado {
  idOficial: number;
  numeroPlaca: string;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno?: string;
}

interface BuscadorOficialModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectOficial: (oficial: OficialSeleccionado) => void;
  oficialSeleccionado?: OficialSeleccionado;
}

// Utilidades: mapear respuesta del API a la interfaz `OficialSeleccionado`
const mapApiToOficial = (item: IGetOficialResponse): OficialSeleccionado => ({
  idOficial: item.idOficial,
  numeroPlaca: item.numeroOficial || "",
  nombre: item.nombre,
  apellidoPaterno: item.apellidoPaterno,
  apellidoMaterno: item.apellidoMaterno || "",
});

export function BuscadorOficialModal({
  open,
  onOpenChange,
  onSelectOficial,
  oficialSeleccionado,
}: BuscadorOficialModalProps) {
  const [busqueda, setBusqueda] = useState("");
  const [resultados, setResultados] = useState<OficialSeleccionado[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  // Modo de búsqueda: 'nombre' o 'numero' (número de placa / número de oficial)
  const [oficialSearchMode, setOficialSearchMode] = useState<"nombre" | "numeroOficial">("nombre");
  const [initialLoaded, setInitialLoaded] = useState(false);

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
      } else {
        // La API devuelve un objeto con { data: IGetOficialResponse[], meta: {...} }
        const apiResponse = res as unknown as { data: IGetOficialResponse[] };
        const oficiales = (apiResponse.data || []).map(mapApiToOficial);
        setResultados(oficiales);
      }
    } catch (err) {
      console.error("❌ Error buscando oficiales:", err);
      setResultados([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Carga inicial de oficiales al abrir el modal (paginado)
  // Replica el patrón del modal de captura: mostrar algunos oficiales de inicio
  // para acelerar la selección sin escribir
  const cargarOficialesIniciales = async () => {
    setIsSearching(true);
    try {
      const res = await getOficialesPaginado(1, 10);
      if (!res) {
        setResultados([]);
        return;
      }
      const oficiales = (res.data || []).map(mapApiToOficial);
      setResultados(oficiales);
    } catch (err) {
      console.error("❌ Error cargando oficiales iniciales:", err);
      setResultados([]);
    } finally {
      setIsSearching(false);
      setInitialLoaded(true);
    }
  };

  // Efecto: cuando se abre el modal, cargar lista inicial si no se ha cargado
  // y si no hay término de búsqueda activo
  // Evita recargas innecesarias si ya se cargó una vez durante la sesión
  useEffect(() => {
    if (open && !initialLoaded && resultados.length === 0 && busqueda.trim().length < 2) {
      cargarOficialesIniciales();
    }
  }, [open, initialLoaded, resultados.length, busqueda]);

  const handleSelectOficial = (oficial: OficialSeleccionado) => {
    onSelectOficial(oficial);
    onOpenChange(false);
    // Limpiar búsqueda
    setBusqueda("");
    setResultados([]);
  };

  const getNombreCompleto = (oficial: OficialSeleccionado) => {
    return `${oficial.nombre} ${oficial.apellidoPaterno} ${oficial.apellidoMaterno || ""}`.trim();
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

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={oficialSearchMode === "numeroOficial" ? "Ej: OF-001, 12345" : "Ej: Juan Pérez, López"}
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

          {/* Resultados de búsqueda */}
          <div className="overflow-y-auto space-y-2">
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
                {isSearching ? (
                  <>
                    <Loader2 className="h-12 w-12 mx-auto mb-3 animate-spin opacity-50" />
                    <p>Cargando oficiales...</p>
                  </>
                ) : (
                  <>
                    <Search className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Ingrese al menos 2 caracteres para buscar</p>
                  </>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
