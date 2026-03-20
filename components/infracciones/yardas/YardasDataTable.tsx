"use client";

import { useState, useMemo } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  useReactTable,
  SortingState,
  FilterFn,
} from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Loader2,
  Building2,
  Phone,
  MapPin,
  Users,
} from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { IGetYardaResponse } from "@/interfaces/yardas/yardasInterface";
import { Badge } from "@/components/ui/badge";
import { EditYardaModal } from "@/components/infracciones/yardas/EditYardaModal";
import { DeleteYardaModal } from "@/components/infracciones/yardas/DeleteYardaModal";

const multiColumnFilter: FilterFn<IGetYardaResponse> = (row, _columnId, value) => {
  const searchValue = String(value || "").toLowerCase();
  const nombre = String(row.original.nombre || "").toLowerCase();
  const direccion = String(row.original.direccion || "").toLowerCase();
  const encargado = String(row.original.encargado || "").toLowerCase();
  const telefono = String(row.original.telefono || "").toLowerCase();

  return (
    nombre.includes(searchValue) ||
    direccion.includes(searchValue) ||
    encargado.includes(searchValue) ||
    telefono.includes(searchValue)
  );
};

interface YardasDataTableProps {
  data: IGetYardaResponse[];
  onDataChange: () => void;
  onPageChange: (page: number) => Promise<void>;
  currentPage: number;
  totalItems: number;
  pageSize: number;
  isLoading: boolean;
}

export function YardasDataTable({
  data,
  onDataChange,
  onPageChange,
  currentPage,
  totalItems,
  pageSize,
  isLoading,
}: YardasDataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState("");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedYarda, setSelectedYarda] = useState<IGetYardaResponse | null>(null);

  const totalPages = Math.ceil(totalItems / pageSize);
  const canPreviousPage = currentPage > 1;
  const canNextPage = currentPage < totalPages;

  const columns: ColumnDef<IGetYardaResponse>[] = useMemo(
    () => [
      {
        accessorKey: "codigo",
        header: "Código",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-gray-500" />
            <span className="font-semibold">{row.original.codigo}</span>
          </div>
        ),
      },
      {
        accessorKey: "nombre",
        header: "Nombre",
      },
      {
        accessorKey: "direccion",
        header: "Dirección",
        cell: ({ row }) => (
          <div className="flex items-start gap-2">
            <MapPin className="h-4 w-4 text-gray-500 flex-shrink-0 mt-0.5" />
            <span className="truncate">{row.original.direccion}</span>
          </div>
        ),
      },
      {
        accessorKey: "encargado",
        header: "Encargado",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-gray-500" />
            <span>{row.original.encargado}</span>
          </div>
        ),
      },
      {
        accessorKey: "telefono",
        header: "Teléfono",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-gray-500" />
            <span>{row.original.telefono}</span>
          </div>
        ),
      },
      {
        accessorKey: "capacidadMaxima",
        header: "Capacidad",
        cell: ({ row }) => <span className="font-medium">{row.original.capacidadMaxima}</span>,
      },
      {
        accessorKey: "tarifaDiaria",
        header: "Tarifa Diaria",
        cell: ({ row }) => (
          <span className="font-semibold text-green-600">
            ${parseFloat(String(row.original.tarifaDiaria)).toFixed(2)}
          </span>
        ),
      },
      {
        accessorKey: "activo",
        header: "Estado",
        cell: ({ row }) => (
          <div>
            {row.original.activo ? (
              <Badge variant="success_outline">
                <CheckCircle className="size-4" />
                <span className="text-sm">Activo</span>
              </Badge>
            ) : (
              <Badge variant="destructive_outline">
                <XCircle className="size-4" />
                <span className="text-sm">Inactivo</span>
              </Badge>
            )}
          </div>
        ),
      },
      {
        id: "actions",
        header: "Acciones",
        cell: ({ row }) => (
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
                  setSelectedYarda(row.original);
                  setIsEditOpen(true);
                }}
              >
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setSelectedYarda(row.original);
                  setIsDeleteOpen(true);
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
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    state: {
      sorting,
      globalFilter: columnFilters,
    },
    globalFilterFn: multiColumnFilter,
  });

  return (
    <div className="w-full space-y-4 bg-white p-4 rounded-lg shadow">
      <div className="flex gap-4 items-center">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar por nombre, dirección, encargado o teléfono..."
            value={columnFilters}
            onChange={(event) => setColumnFilters(event.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="border rounded-lg overflow-hidden">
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
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Cargando...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No se encontraron corralones.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500">
          Página {currentPage} de {totalPages} ({totalItems} total)
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={!canPreviousPage || isLoading}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={!canNextPage || isLoading}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {selectedYarda && (
        <>
          <EditYardaModal
            isOpen={isEditOpen}
            onOpenChange={setIsEditOpen}
            yarda={selectedYarda}
            onSuccess={onDataChange}
          />
          <DeleteYardaModal
            isOpen={isDeleteOpen}
            onOpenChange={setIsDeleteOpen}
            yarda={selectedYarda}
            onSuccess={onDataChange}
          />
        </>
      )}
    </div>
  );
}
