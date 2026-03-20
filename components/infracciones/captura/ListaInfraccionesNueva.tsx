"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Eye, Search, ChevronLeft, ChevronRight, Trash2, Edit, Loader, X, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Infraccion } from "@/interfaces/infraccionInterfaces";
import { deleteInfraccion, getInfracciones } from "@/actions/infraccionesActions";
import { InfraccionDetailModalCompleto } from "./InfraccionDetailModalCompleto";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface PaginationInfo {
  total: number;
  totalPages: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface ListaInfraccionesNuevaProps {
  infracciones: Infraccion[];
  pagination: PaginationInfo;
}

export function ListaInfraccionesNueva({ infracciones: initialInfracciones, pagination }: ListaInfraccionesNuevaProps) {
  // console.log("🚀 ~ ListaInfraccionesNueva ~ infracciones:", initialInfracciones)
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchType, setSearchType] = useState<"folio" | "folioBoleta">("folio");
  const [infracciones, setInfracciones] = useState<Infraccion[]>(initialInfracciones);
  // console.log("🚀 ~ ListaInfraccionesNueva ~ infracciones:", infracciones)
  const [currentPagination, setCurrentPagination] = useState(pagination);
  const [selectedInfraccion, setSelectedInfraccion] = useState<Infraccion | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [infraccionToDelete, setInfraccionToDelete] = useState<Infraccion | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("es-MX", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      toast.error("Por favor ingresa un valor para buscar");
      return;
    }

    setIsSearching(true);
    try {
      // Enviar solo el parámetro que el usuario seleccionó
      let folio: string | undefined;
      let folioBoleta: string | undefined;

      if (searchType === "folio") {
        folio = searchTerm;
      } else {
        folioBoleta = searchTerm;
      }

      const result = await getInfracciones(1, 5, folio, folioBoleta);

      setInfracciones(result.infracciones);
      setCurrentPagination(result.pagination);

      if (result.infracciones.length === 0) {
        toast.info("No se encontraron infracciones con ese criterio");
      } else {
        toast.success(`Se encontraron ${result.infracciones.length} infracción(es)`);
      }
    } catch (error) {
      console.error("❌ Error en la búsqueda:", error);
      toast.error("Error al buscar infracciones");
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);

    // Si el input se vacía, mostrar todas las infracciones automáticamente
    if (value === "") {
      setIsSearching(true);
      getInfracciones(1, 5)
        .then((result) => {
          setInfracciones(result.infracciones);
          setCurrentPagination(result.pagination);
        })
        .catch((error) => {
          console.error("❌ Error al cargar infracciones:", error);
          toast.error("Error al cargar las infracciones");
        })
        .finally(() => {
          setIsSearching(false);
        });
    }
  };

  const handlePageChange = async (newPage: number) => {
    setIsSearching(true);
    try {
      let folio: string | undefined;
      let folioBoleta: string | undefined;

      if (searchTerm) {
        if (searchType === "folio") {
          folio = searchTerm;
        } else {
          folioBoleta = searchTerm;
        }
      }

      const result = await getInfracciones(newPage, 5, folio, folioBoleta);
      setInfracciones(result.infracciones);
      setCurrentPagination(result.pagination);
    } catch (error) {
      console.error("❌ Error al cambiar página:", error);
      toast.error("Error al cargar la página");
    } finally {
      setIsSearching(false);
    }
  };

  const handleDeleteClick = (infraccion: Infraccion) => {
    setInfraccionToDelete(infraccion);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!infraccionToDelete?.idInfraccion) return;

    setIsDeleting(true);
    try {
      const response = await deleteInfraccion(infraccionToDelete.idInfraccion);

      // Verificar que la respuesta sea exitosa
      if (!response.success) {
        throw new Error(response.message || "Error al eliminar la infracción");
      }

      console.log("✅ Infracción eliminada (lógicamente):", response.data?.tipoEliminacion);

      toast.success("Infracción cancelada correctamente", {
        description: `Tipo de eliminación: ${response.data?.tipoEliminacion || "lógica"}`,
      });

      setDeleteConfirmOpen(false);
      setInfraccionToDelete(null);

      // Recargar la página para reflejar los cambios después de un breve delay
      router.refresh();
    } catch (error) {
      console.error("❌ Error al eliminar la infracción:", error);
      toast.error("Error al eliminar la infracción", {
        description: error instanceof Error ? error.message : "No se pudo eliminar la infracción",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <PageHeader
        title="Gestión de Infracciones"
        description="Administra y consulta las infracciones registradas en el sistema"
        icon="TicketPlus"
      >
        <Button onClick={() => router.push("/infracciones/captura/nueva")}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Infracción
        </Button>
      </PageHeader>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-2 mb-4">
            <Select value={searchType} onValueChange={(value) => setSearchType(value as "folio" | "folioBoleta")}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="folio">Buscar por Folio</SelectItem>
                <SelectItem value="folioBoleta">Buscar por Folio Boleta</SelectItem>
              </SelectContent>
            </Select>
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                ref={searchInputRef}
                placeholder={searchType === "folio" ? "Ingresa el folio..." : "Ingresa el folio boleta..."}
                value={searchTerm}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                disabled={isSearching}
                className="pl-10 pr-10"
              />
              {searchTerm && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setIsSearching(true);
                    getInfracciones(1, 5)
                      .then((result) => {
                        setInfracciones(result.infracciones);
                        setCurrentPagination(result.pagination);
                      })
                      .catch((error) => {
                        console.error("❌ Error al cargar infracciones:", error);
                        toast.error("Error al cargar las infracciones");
                      })
                      .finally(() => {
                        setIsSearching(false);
                      });
                  }}
                  disabled={isSearching}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                  title="Limpiar búsqueda"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button
              onClick={handleSearch}
              disabled={isSearching || !searchTerm.trim()}
              className="gap-2"
            >
              {isSearching ? (
                <>
                  <Loader className="h-4 w-4 animate-spin" />
                  Buscando...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Buscar
                </>
              )}
            </Button>
          </div>

            <motion.div
              className="overflow-x-auto"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Folio</TableHead>
                    <TableHead>Folio Boleta</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Fecha/Hora</TableHead>
                    <TableHead>Infractor / Contribuyente</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Monto</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {infracciones.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      {searchTerm
                        ? "No se encontraron infracciones que coincidan con la búsqueda"
                        : "No hay infracciones registradas. Comience creando una nueva."}
                    </TableCell>
                  </TableRow>
                  ) : (
                    <AnimatePresence mode="wait">
                      {infracciones.map((infraccion: Infraccion, idx) => (
                        <motion.tr
                          key={infraccion.idInfraccion}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{
                            duration: 0.2,
                            delay: Math.min(idx * 0.03, 0.4),
                          }}
                          className="hover:bg-muted/50 border-b"
                        >
                      <TableCell className="font-medium">{infraccion.folio}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{infraccion.folioBoleta || "—"}</TableCell>
                      <TableCell>{infraccion.tipoInfraccion?.nombre || "N/A"}</TableCell>
                      <TableCell>{formatDate(infraccion.fechaHora)}</TableCell>
                      <TableCell>
                        {infraccion.contribuyentes?.nombre || infraccion.infractores_no_registrados?.nombreCompleto || infraccion.infractores_no_registrados?.nombre || "N/A"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            infraccion.estadoAdeudo?.nombre === "Pagada"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {infraccion.estadoAdeudo?.nombre || "N/A"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {typeof infraccion.montoInfraccion === 'number'
                          ? `$${infraccion.montoInfraccion.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                          : infraccion.montoInfraccion ? `$${Number(infraccion.montoInfraccion).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Abrir menú</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedInfraccion(infraccion);
                                setModalOpen(true);
                              }}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              Ver detalles
                            </DropdownMenuItem>
                            {infraccion.estadoAdeudo?.nombre !== "Cancelado" && (
                              <>
                                <DropdownMenuItem
                                  onClick={() => router.push(`/infracciones/captura/${infraccion.idInfraccion}`)}
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDeleteClick(infraccion)}
                                  className="text-red-600"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Eliminar
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  )}
                </TableBody>
              </Table>
            </motion.div>

          {/* Controles de paginación */}
          <motion.div
            className="flex items-center justify-between mt-6 pt-4 border-t"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="text-sm text-muted-foreground">
              Mostrando {infracciones.length} de {currentPagination.total} infracciones • Página {currentPagination.currentPage} de {currentPagination.totalPages}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPagination.currentPage - 1)}
                disabled={!currentPagination.hasPreviousPage || isSearching}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Anterior
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPagination.currentPage + 1)}
                disabled={!currentPagination.hasNextPage || isSearching}
              >
                Siguiente
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>

      <InfraccionDetailModalCompleto
        infraccionId={selectedInfraccion?.idInfraccion || null}
        open={modalOpen}
        onOpenChange={(open: boolean) => {
          setModalOpen(open);
          if (!open) setSelectedInfraccion(null);
        }}
      />

      {/* =============== ALERT DIALOG DE CONFIRMACIÓN DE ELIMINACIÓN ==================== */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar infracción?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Está seguro de que desea eliminar la infracción <strong>{infraccionToDelete?.folioBoleta || infraccionToDelete?.folio}</strong>? Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeleting ? "Eliminando..." : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
