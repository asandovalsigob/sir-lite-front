"use client";

import { useState } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  useReactTable,
  SortingState,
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { IGetTipoAdeudoDescuentoResponse } from "@/interfaces/tipoAdeudoDescuentoInterfaces";
import { deleteTipoAdeudoDescuento } from "@/actions/tipoAdeudoDescuentoActions";
import { EditTipoAdeudoDescuentoModal } from "./EditTipoAdeudoDescuentoModal";
import { toast } from "sonner";
import {
  MoreHorizontal,
  Edit,
  Trash2,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Search,
} from "lucide-react";

interface TiposAdeudosDescuentosDataTableProps {
  data: IGetTipoAdeudoDescuentoResponse[];
  onDataChange: () => void;
  onPageChange: (page: number) => void;
  currentPage: number;
  totalItems: number;
  pageSize: number;
  isLoading: boolean;
}

export function TiposAdeudosDescuentosDataTable({
  data,
  onDataChange,
  onPageChange,
  currentPage,
  totalItems,
  pageSize,
  isLoading,
}: TiposAdeudosDescuentosDataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [selectedRecord, setSelectedRecord] = useState<IGetTipoAdeudoDescuentoResponse | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<IGetTipoAdeudoDescuentoResponse | null>(null);

  const columns: ColumnDef<IGetTipoAdeudoDescuentoResponse>[] = [
    {
      accessorKey: "tipos_adeudo",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-8 w-full justify-start px-2"
        >
          Tipo de Adeudo
          {column.getIsSorted() === "asc" ? (
            <ChevronUp className="ml-2 h-4 w-4" />
          ) : column.getIsSorted() === "desc" ? (
            <ChevronDown className="ml-2 h-4 w-4" />
          ) : (
            <ChevronsUpDown className="ml-2 h-4 w-4" />
          )}
        </Button>
      ),
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.tipos_adeudo?.nombre}</p>
          <p className="text-sm text-gray-500">{row.original.tipos_adeudo?.codigo}</p>
        </div>
      ),
    },
    {
      accessorKey: "descuentos",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-8 w-full justify-start px-2"
        >
          Descuento
          {column.getIsSorted() === "asc" ? (
            <ChevronUp className="ml-2 h-4 w-4" />
          ) : column.getIsSorted() === "desc" ? (
            <ChevronDown className="ml-2 h-4 w-4" />
          ) : (
            <ChevronsUpDown className="ml-2 h-4 w-4" />
          )}
        </Button>
      ),
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.descuentos?.nombre}</p>
          <p className="text-sm text-gray-500">
            {row.original.descuentos?.valor}% {row.original.descuentos?.tipoDescuento}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "prioridadEspecifica",
      header: "Prioridad",
      cell: ({ row }) => (
        <div className="text-center">
          <span className="inline-flex items-center justify-center rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-800">
            {row.original.prioridadEspecifica}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "aplicaAutomaticamente",
      header: "Aplicación",
      cell: ({ row }) => (
        <div className="text-center">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
              row.original.aplicaAutomaticamente
                ? "bg-green-100 text-green-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {row.original.aplicaAutomaticamente ? "Automática" : "Manual"}
          </span>
        </div>
      ),
    },
    {
      accessorKey: "activo",
      header: "Estado",
      cell: ({ row }) => (
        <div className="text-center">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
              row.original.activo
                ? "bg-emerald-100 text-emerald-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {row.original.activo ? "Activo" : "Inactivo"}
          </span>
        </div>
      ),
    },
    {
      id: "acciones",
      header: "Acciones",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Acciones</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                setSelectedRecord(row.original);
                setIsEditModalOpen(true);
              }}
            >
              <Edit className="mr-2 h-4 w-4" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setRecordToDelete(row.original);
                setIsDeleteDialogOpen(true);
              }}
              className="text-red-600"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  async function handleDelete(record: IGetTipoAdeudoDescuentoResponse) {
    const result = await deleteTipoAdeudoDescuento(record.idTipoAdeudoDescuento);
    if (result.error) {
      toast.error(result.message);
    } else {
      toast.success("✅ Relación eliminada correctamente");
      setIsDeleteDialogOpen(false);
      setRecordToDelete(null);
      onDataChange();
    }
  }

  const totalPages = Math.ceil(totalItems / pageSize);

  return (
    <div className="space-y-4 bg-white rounded-lg border border-stone-200 shadow-sm p-6">
      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-gray-400" />
        <Input
          placeholder="Buscar por tipo de adeudo o descuento..."
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <div className="overflow-x-auto rounded-lg border border-stone-200">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="bg-stone-50">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="text-gray-700 font-semibold">
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center py-8">
                  <div className="flex justify-center items-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center py-8 text-gray-500">
                  No hay registros disponibles
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-stone-50">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-4">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-6">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <PaginationItem key={page}>
                  <PaginationLink
                    onClick={() => onPageChange(page)}
                    isActive={page === currentPage}
                    className="cursor-pointer"
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ))}

              <PaginationItem>
                <PaginationNext
                  onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
                  className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* Modal de Edición */}
      {selectedRecord && (
        <EditTipoAdeudoDescuentoModal
          isOpen={isEditModalOpen}
          onOpenChange={setIsEditModalOpen}
          record={selectedRecord}
          onSuccess={() => {
            setIsEditModalOpen(false);
            setSelectedRecord(null);
            onDataChange();
          }}
        />
      )}

      {/* Diálogo de Confirmación de Eliminación */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar relación?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Está seguro de que desea eliminar esta relación entre{" "}
              <strong>{recordToDelete?.tipos_adeudo?.nombre}</strong> y{" "}
              <strong>{recordToDelete?.descuentos?.nombre}</strong>? Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogAction
            onClick={() => recordToDelete && handleDelete(recordToDelete)}
            className="bg-red-600 hover:bg-red-700"
          >
            Eliminar
          </AlertDialogAction>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
