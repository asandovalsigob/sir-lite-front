"use client";

import React, { useState, useEffect } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Infraccion } from "@/interfaces/infraccionInterfaces";
import { getInfracciones } from "@/actions/infraccionesActions";
import { buscarInfraccionSchema, BuscarInfraccionFormData } from "@/schemas/infraccionBusquedaSchema";
import { toast } from "sonner";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSelect: (infraccion: Infraccion) => void;
};

const PAGE_SIZE = 10;

export default function BuscarInfraccionModal({ open, onOpenChange, onSelect }: Props) {
  const [infracciones, setInfracciones] = useState<Infraccion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [searchFilters, setSearchFilters] = useState<{ folio?: string; folioBoleta?: string }>({});
  const [initialLoaded, setInitialLoaded] = useState(false);

  // Carga inicial de infracciones al abrir el modal (primeras 10, sin filtros)
  useEffect(() => {
    const cargarIniciales = async () => {
      if (!open || initialLoaded || hasSearched) return;
      setIsLoading(true);
      try {
        const result = await getInfracciones(1, PAGE_SIZE);
        if (!result || result.infracciones.length === 0) {
          setInfracciones([]);
          setTotalPages(0);
        } else {
          setInfracciones(result.infracciones);
          setTotalPages(result.pagination.totalPages);
        }
        setInitialLoaded(true);
      } catch (error) {
        console.error("Error cargando infracciones iniciales:", error);
        setInfracciones([]);
        setTotalPages(0);
      } finally {
        setIsLoading(false);
      }
    };
    cargarIniciales();
  }, [open, initialLoaded, hasSearched]);

  const form = useForm<BuscarInfraccionFormData>({
    resolver: zodResolver(buscarInfraccionSchema),
    mode: "onBlur",
    defaultValues: {
      folio: "",
      folioBoleta: "",
    },
  });

  const onSubmit: SubmitHandler<BuscarInfraccionFormData> = async (data) => {
    setCurrentPage(1);
    await performSearch(1, data);
  };

  async function performSearch(page: number, data: BuscarInfraccionFormData) {
    setIsLoading(true);
    try {
      const folio = data.folio?.trim() || undefined;
      const folioBoleta = data.folioBoleta?.trim() || undefined;

      setSearchFilters({ folio, folioBoleta });

      const result = await getInfracciones(page, PAGE_SIZE, folio, folioBoleta);

      if (!result || result.infracciones.length === 0) {
        toast.info("No se encontraron infracciones");
        setInfracciones([]);
        setTotalPages(0);
      } else {
        setInfracciones(result.infracciones);
        setTotalPages(result.pagination.totalPages);
      }
      setHasSearched(true);
    } catch (error) {
      console.error("Error en la búsqueda:", error);
      toast.error("Error en la búsqueda");
      setInfracciones([]);
      setTotalPages(0);
    } finally {
      setIsLoading(false);
    }
  }

  async function handlePageChange(newPage: number) {
    if (newPage < 1 || newPage > totalPages) return;
    setCurrentPage(newPage);
    const folio = searchFilters.folio?.trim() || undefined;
    const folioBoleta = searchFilters.folioBoleta?.trim() || undefined;
    await performSearch(newPage, { folio: folio || "", folioBoleta: folioBoleta || "" });
  }

  function handleSelect(infraccion: Infraccion) {
    onSelect(infraccion);
    onOpenChange(false);
    form.reset();
    setInfracciones([]);
    setHasSearched(false);
    setCurrentPage(1);
    setSearchFilters({});
  }

  function handleOpenChange(newOpen: boolean) {
    if (!newOpen) {
      form.reset();
      setInfracciones([]);
      setHasSearched(false);
      setCurrentPage(1);
      setSearchFilters({});
      setInitialLoaded(false);
    }
    onOpenChange(newOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Buscar Infracción para Retiro</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 p-4">
          {/* Formulario de búsqueda */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <FormField
                  control={form.control}
                  name="folio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Folio</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: FT-20251029-150557-4685" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="folioBoleta"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Folio de Boleta</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: FOL-123" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="gap-2"
                >
                  {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isLoading ? "Buscando..." : "Buscar"}
                </Button>
              </div>
            </form>
          </Form>

          {/* Tabla de resultados / Loader inicial */}
          {!hasSearched && !initialLoaded && isLoading && (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="h-6 w-6 mr-2 animate-spin" />
              Cargando infracciones...
            </div>
          )}

          {(hasSearched || initialLoaded) && (
            <div className="space-y-4 relative">
              {infracciones.length > 0 ? (
                <>
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Folio</TableHead>
                          <TableHead>Folio Boleta</TableHead>
                          <TableHead>Fecha</TableHead>
                          <TableHead>Monto</TableHead>
                          <TableHead>Tipo</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead>Acción</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {infracciones.map((infraccion) => (
                          <TableRow key={infraccion.idInfraccion}>
                            <TableCell className="font-mono text-sm">{infraccion.folio}</TableCell>
                            <TableCell>{infraccion.folioBoleta || "-"}</TableCell>
                            <TableCell>
                              {infraccion.fechaHora
                                ? new Date(infraccion.fechaHora).toLocaleDateString("es-ES", {
                                    year: "numeric",
                                    month: "2-digit",
                                    day: "2-digit",
                                  })
                                : "-"}
                            </TableCell>
                            <TableCell>${Number(infraccion.montoInfraccion).toFixed(2)}</TableCell>
                            <TableCell>{infraccion.tipoInfraccion?.nombre || "-"}</TableCell>
                            <TableCell>{infraccion.estadoAdeudo?.nombre || "-"}</TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                onClick={() => handleSelect(infraccion)}
                                variant="default"
                              >
                                Seleccionar
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Paginación */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        Página {currentPage} de {totalPages}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePageChange(currentPage - 1)}
                          disabled={currentPage === 1 || isLoading}
                          className="gap-2"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Anterior
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={currentPage === totalPages || isLoading}
                          className="gap-2"
                        >
                          Siguiente
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No se encontraron infracciones
                </div>
              )}

              {/* Overlay de carga para evitar acciones repetidas durante búsqueda/paginación */}
              {isLoading && (
                <div className="absolute inset-0 bg-background/70 backdrop-blur-sm flex items-center justify-center">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Cargando...
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => handleOpenChange(false)}>
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
