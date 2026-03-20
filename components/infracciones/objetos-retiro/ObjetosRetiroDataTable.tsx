"use client";

import { useState, useCallback, useMemo } from "react";
import {
  ColumnDef,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { IGetObjetoRetiroResponse } from "@/interfaces/objetoRetiroInterfaces";
import { MoreHorizontal, Package, Edit, Trash2, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { EditObjetoRetiroModal } from "@/components/infracciones/objetos-retiro/EditObjetoRetiroModal";
import { DeleteObjetoRetiroModal } from "@/components/infracciones/objetos-retiro/DeleteObjetoRetiroModal";
import { includesIgnoreAccents } from "@/lib/utils";

interface ObjetosRetiroDataTableProps {
  data: IGetObjetoRetiroResponse[];
  onDataChange: () => void;
  isLoading: boolean;
}

const ITEMS_PER_PAGE = 10;

/**
 * Componente DataTable para objetos de retiro
 * Implementa: sorting, búsqueda, paginación, y acciones CRUD
 * Todo funciona en el frontend (client-side)
 */
export function ObjetosRetiroDataTable({ data, onDataChange, isLoading }: ObjetosRetiroDataTableProps) {
  // Estado de tabla
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  
  // Estado de búsqueda y paginación
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showOnlyActive, setShowOnlyActive] = useState(true);
  
  // Estado de modales
  const [selectedObjetoRetiro, setSelectedObjetoRetiro] = useState<IGetObjetoRetiroResponse | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  /**
   * Filtra datos por búsqueda (código o nombre) y por estado (activo/inactivo)
   * Búsqueda case-insensitive sin acentos
   */
  const filteredData = useMemo(() => {
    let filtered = [...data];

    // Filtro por búsqueda sin acentos
    if (searchTerm.trim()) {
      filtered = filtered.filter((item) =>
        includesIgnoreAccents(item.codigo, searchTerm) ||
        includesIgnoreAccents(item.nombre, searchTerm)
      );
    }

    // Filtro por estado
    if (showOnlyActive) {
      filtered = filtered.filter((item) => item.activo);
    }

    return filtered;
  }, [data, searchTerm, showOnlyActive]);

  /**
   * Ordena datos: primero activos, luego por código
   * Memoizado para no recalcular en cada render
   */
  const sortedData = useMemo(() => {
    return [...filteredData].sort((a, b) => {
      // Primero ordenar por estado (activo primero)
      if (a.activo !== b.activo) {
        return a.activo ? -1 : 1;
      }
      // Luego ordenar por código alfabéticamente
      return a.codigo.localeCompare(b.codigo);
    });
  }, [filteredData]);

  /**
   * Calcula datos paginados (solo para mostrar en tabla)
   */
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return sortedData.slice(startIndex, endIndex);
  }, [sortedData, currentPage]);

  /**
   * Calcula información de paginación
   */
  const paginationInfo = useMemo(() => {
    const totalItems = sortedData.length;
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    const startItem = (currentPage - 1) * ITEMS_PER_PAGE + 1;
    const endItem = Math.min(currentPage * ITEMS_PER_PAGE, totalItems);

    return {
      totalItems,
      totalPages,
      startItem,
      endItem,
      currentPage,
    };
  }, [sortedData.length, currentPage]);

  /**
   * Handler para cambiar página
   */
  const handlePreviousPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  }, []);

  /**
   * Handler para ir a la siguiente página
   */
  const handleNextPage = useCallback(() => {
    setCurrentPage((prev) =>
      Math.min(prev + 1, paginationInfo.totalPages)
    );
  }, [paginationInfo.totalPages]);

  /**
   * Handler para cambiar el término de búsqueda
   * Resetea a página 1 cuando se busca
   */
  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  }, []);

  /**
   * Handler para abrir modal de edición
   * useCallback previene recreación innecesaria
   */
  const handleOpenEdit = useCallback((objeto: IGetObjetoRetiroResponse) => {
    setSelectedObjetoRetiro(objeto);
    setIsEditModalOpen(true);
  }, []);

  /**
   * Handler para abrir modal de eliminación
   */
  const handleOpenDelete = useCallback((objeto: IGetObjetoRetiroResponse) => {
    setSelectedObjetoRetiro(objeto);
    setIsDeleteModalOpen(true);
  }, []);

  /**
   * Handler cuando edición es exitosa
   * Cierra modal y refresca datos
   */
  const handleEditSuccess = useCallback(() => {
    setIsEditModalOpen(false);
    setSelectedObjetoRetiro(null);
    onDataChange();
  }, [onDataChange]);

  /**
   * Handler cuando eliminación es exitosa
   */
  const handleDeleteSuccess = useCallback(() => {
    setIsDeleteModalOpen(false);
    setSelectedObjetoRetiro(null);
    onDataChange();
  }, [onDataChange]);

  /**
   * Definición de columnas - memoizada para optimizar performance
   */
  const columns: ColumnDef<IGetObjetoRetiroResponse>[] = useMemo(
    () => [
      {
        accessorKey: "codigo",
        header: "Código",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-blue-500" />
            <span className="font-medium">{row.getValue("codigo")}</span>
          </div>
        ),
      },
      {
        accessorKey: "nombre",
        header: "Nombre",
        cell: ({ row }) => <span>{row.getValue("nombre")}</span>,
      },
      {
        accessorKey: "requiereInventario",
        header: "Inventario",
        cell: ({ row }) => (
          <div className="flex justify-center">
            {row.getValue("requiereInventario") ? (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                Sí
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                No
              </span>
            )}
          </div>
        ),
      },
      {
        accessorKey: "requiereYarda",
        header: "Corralón",
        cell: ({ row }) => (
          <div className="flex justify-center">
            {row.getValue("requiereYarda") ? (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                Sí
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                No
              </span>
            )}
          </div>
        ),
      },
      {
        accessorKey: "requiereGrua",
        header: "Grúa",
        cell: ({ row }) => (
          <div className="flex justify-center">
            {row.getValue("requiereGrua") ? (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                Sí
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                No
              </span>
            )}
          </div>
        ),
      },
      {
        accessorKey: "activo",
        header: "Estado",
        cell: ({ row }) => (
          <div className="flex justify-center">
            {row.getValue("activo") ? (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                Activo
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                Inactivo
              </span>
            )}
          </div>
        ),
      },
      {
        accessorKey: "_count.retiros",
        header: "Retiros",
        cell: ({ row }) => (
          <div className="text-center font-semibold">
            {row.original._count?.retiros || 0}
          </div>
        ),
      },
      {
        id: "acciones",
        header: "Acciones",
        cell: ({ row }) => (
          <div className="flex justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Abrir menú</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => handleOpenEdit(row.original)}
                  className="cursor-pointer"
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleOpenDelete(row.original)}
                  className="cursor-pointer text-red-600"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    [handleOpenEdit, handleOpenDelete]
  );

  // Instancia de tabla
  const table = useReactTable({
    data: paginatedData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    state: {
      sorting,
      columnVisibility,
    },
  });

  return (
    <div className="space-y-4 bg-white mb-8 p-4 rounded-md shadow-sm">
      {/* Controles de búsqueda y filtro */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Buscador */}
        <div className="relative w-full sm:flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar por código o nombre..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Filtro de Estado */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Label htmlFor="status-filter" className="text-sm font-medium cursor-pointer">
            {showOnlyActive ? "Solo Activos" : "Todos"}
          </Label>
          <Switch
            id="status-filter"
            checked={showOnlyActive}
            onCheckedChange={setShowOnlyActive}
          />
        </div>
      </div>

      {/* Tabla */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  <div className="flex justify-center items-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  {searchTerm
                    ? "No hay resultados para tu búsqueda"
                    : showOnlyActive
                    ? "No hay objetos activos"
                    : "No hay objetos de retiro"}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Información de paginación y controles */}
      {sortedData.length > 0 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Mostrando{" "}
            <span className="font-semibold">
              {paginationInfo.startItem}-{paginationInfo.endItem}
            </span>{" "}
            de{" "}
            <span className="font-semibold">
              {paginationInfo.totalItems}
            </span>{" "}
            resultados
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePreviousPage}
              disabled={currentPage === 1 || isLoading}
              className="gap-1"
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Button>

            <div className="flex items-center gap-2">
              {Array.from({ length: paginationInfo.totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    disabled={isLoading}
                  >
                    {page}
                  </Button>
                )
              )}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleNextPage}
              disabled={
                currentPage === paginationInfo.totalPages || isLoading
              }
              className="gap-1"
            >
              Siguiente
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Modales - Solo se renderizan si hay datos seleccionados */}
      {selectedObjetoRetiro && (
        <>
          <EditObjetoRetiroModal
            isOpen={isEditModalOpen}
            onOpenChange={setIsEditModalOpen}
            objetoRetiro={selectedObjetoRetiro}
            onSuccess={handleEditSuccess}
          />
          <DeleteObjetoRetiroModal
            isOpen={isDeleteModalOpen}
            onOpenChange={setIsDeleteModalOpen}
            objetoRetiro={selectedObjetoRetiro}
            onSuccess={handleDeleteSuccess}
          />
        </>
      )}
    </div>
  );
}
