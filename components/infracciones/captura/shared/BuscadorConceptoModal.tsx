"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";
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
import { IGetConceptoAdeudoResponse } from "@/interfaces/conceptosAdeudoInterfaces";
import { includesIgnoreAccents } from "@/lib/utils";

interface BuscadorConceptoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectConcepto: (concepto: IGetConceptoAdeudoResponse) => void;
  conceptosAdeudo: IGetConceptoAdeudoResponse[]; // Catálogo de conceptos de adeudo
}

export function BuscadorConceptoModal({
  open,
  onOpenChange,
  onSelectConcepto,
  conceptosAdeudo,
}: BuscadorConceptoModalProps) {
  const [busqueda, setBusqueda] = useState("");
  const [resultados, setResultados] = useState<IGetConceptoAdeudoResponse[]>([]);

  // =============== MOSTRAR TODOS LOS CONCEPTOS AL ABRIR ====================
  // Cuando el modal se abre, mostrar todos los conceptos disponibles
  useEffect(() => {
    if (open) {
      setResultados(conceptosAdeudo);
      setBusqueda("");
    }
  }, [open, conceptosAdeudo]);

  // =============== FILTRAR CONCEPTOS EN TIEMPO REAL ====================
  // Actualizar resultados mientras el usuario digita (sin necesidad de botón de búsqueda)
  useEffect(() => {
    if (busqueda.trim().length === 0) {
      // Si no hay búsqueda, mostrar todos
      setResultados(conceptosAdeudo);
    } else if (busqueda.trim().length >= 2) {
      // Si hay al menos 2 caracteres, filtrar
      const resultadosFiltrados = conceptosAdeudo.filter((concepto) => {
        return (
          includesIgnoreAccents(concepto.codigo, busqueda) ||
          includesIgnoreAccents(concepto.nombre, busqueda) ||
          includesIgnoreAccents(concepto.descripcion || "", busqueda)
        );
      });
      setResultados(resultadosFiltrados);
    }
    // Si hay menos de 2 caracteres (pero más de 0), no filtrar aún
  }, [busqueda, conceptosAdeudo]);

  const handleSelectConcepto = (concepto: IGetConceptoAdeudoResponse) => {
    onSelectConcepto(concepto);
    onOpenChange(false);
    // Limpiar búsqueda
    setBusqueda("");
    setResultados([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="wide max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Buscar Concepto de Adeudo</DialogTitle>
          <DialogDescription>
            Busque por código, nombre o descripción del concepto. Se muestran todos los conceptos disponibles.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          {/* Buscador - Ahora solo es un filtro */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Ingrese código, nombre o descripción del concepto para filtrar..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setBusqueda("");
                  }
                }}
                className="pl-10"
                autoFocus
              />
            </div>
            {busqueda && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setBusqueda("")}
              >
                Limpiar
              </Button>
            )}
          </div>

          {/* Resultados - Siempre mostrando algo */}
          <div className="flex-1 overflow-y-auto space-y-2">
            {resultados.length > 0 ? (
              <>
                <p className="text-sm text-muted-foreground mb-2">
                  {busqueda 
                    ? `${resultados.length} resultado(s) encontrado(s)` 
                    : `Total de conceptos disponibles: ${resultados.length}`}
                </p>
                {resultados.map((concepto) => (
                  <Card
                    key={concepto.idConcepto}
                    className="p-4 cursor-pointer transition-all hover:shadow-md hover:border-primary/50"
                    onClick={() => handleSelectConcepto(concepto)}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="secondary" className="font-mono text-xs">
                              {concepto.codigo}
                            </Badge>
                            <p className="font-medium">{concepto.nombre}</p>
                          </div>
                          {concepto.descripcion && (
                            <p className="text-sm text-muted-foreground">
                              {concepto.descripcion}
                            </p>
                          )}
                          {concepto.montoFijo && (
                            <p className="text-sm font-semibold mt-2">
                              Monto: ${Number(concepto.montoFijo).toFixed(2)}
                            </p>
                          )}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectConcepto(concepto);
                          }}
                        >
                          Seleccionar
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Search className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No se encontraron resultados para &quot;{busqueda}&quot;</p>
                <p className="text-sm mt-2">Intente con otros términos de búsqueda</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
