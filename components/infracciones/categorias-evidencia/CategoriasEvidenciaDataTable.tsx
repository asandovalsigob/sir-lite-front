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
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Loader2,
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

import { IGetCategoriaEvidenciaResponse } from "@/interfaces/categoriasEvidenciaInterfaces";
import { Badge } from "@/components/ui/badge";
import { EditCategoriaEvidenciaModal } from "@/components/infracciones/categorias-evidencia/EditCategoriaEvidenciaModal";
import { DeleteCategoriaEvidenciaModal } from "@/components/infracciones/categorias-evidencia/DeleteCategoriaEvidenciaModal";

const multiColumnFilter: FilterFn<IGetCategoriaEvidenciaResponse> = (
  row,
  _columnId,
  value
) => {
  const searchValue = String(value || "").toLowerCase();
  const codigo = String(row.original.codigo || "").toLowerCase();
  const nombre = String(row.original.nombre || "").toLowerCase();
  const descripcion = String(row.original.descripcion || "").toLowerCase();

  return (
    codigo.includes(searchValue) ||
    nombre.includes(searchValue) ||
    descripcion.includes(searchValue)
  );
};

interface CategoriasEvidenciaDataTableProps {
  data: IGetCategoriaEvidenciaResponse[];
  onDataChange: () => void;
  isLoading: boolean;
}

export function CategoriasEvidenciaDataTable({
  data,
  onDataChange,
  isLoading,
}: CategoriasEvidenciaDataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState("");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedCategoria, setSelectedCategoria] =
    useState<IGetCategoriaEvidenciaResponse | null>(null);

  const columns: ColumnDef<IGetCategoriaEvidenciaResponse>[] = useMemo(
    () => [
      {
        accessorKey: "codigo",
        header: "Código",
        cell: ({ row }) => <span className="font-mono text-sm">{row.original.codigo}</span>,
      },
      {
        accessorKey: "nombre",
        header: "Nombre",
      },
      {
        accessorKey: "descripcion",
        header: "Descripción",
        cell: ({ row }) => (
          <p className="max-w-xs truncate text-sm text-gray-600">
            {row.original.descripcion}
          </p>
        ),
      },
      {
        accessorKey: "esPublico",
        header: "Visibilidad",
        cell: ({ row }) => (
          <Badge variant={row.original.esPublico ? "default" : "secondary"}>
            {row.original.esPublico ? "Público" : "Privado"}
          </Badge>
        ),
      },
      {
        accessorKey: "activo",
        header: "Estado",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            {row.original.activo ? (
              <>
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm text-green-600">Activo</span>
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 text-red-600" />
                <span className="text-sm text-red-600">Inactivo</span>
              </>
            )}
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
                <span className="sr-only">Abrir menú</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Acciones</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  setSelectedCategoria(row.original);
                  setIsEditOpen(true);
                }}
              >
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setSelectedCategoria(row.original);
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
    state: {
      sorting,
      globalFilter: columnFilters,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    globalFilterFn: multiColumnFilter,
  });

  return (
    <div className="space-y-4 bg-white p-4 rounded-lg shadow-sm">
      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-gray-400" />
        <Input
          placeholder="Buscar por código, nombre o descripción..."
          value={columnFilters}
          onChange={(e) => setColumnFilters(e.target.value)}
          className="w-full"
        />
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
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
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-gray-500"
                >
                  No hay categorías de evidencia registradas
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <EditCategoriaEvidenciaModal
        isOpen={isEditOpen}
        onOpenChange={setIsEditOpen}
        categoria={selectedCategoria}
        onSuccess={() => {
          setIsEditOpen(false);
          setSelectedCategoria(null);
          onDataChange();
        }}
      />

      <DeleteCategoriaEvidenciaModal
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        categoria={selectedCategoria}
        onSuccess={() => {
          setIsDeleteOpen(false);
          setSelectedCategoria(null);
          onDataChange();
        }}
      />
    </div>
  );
}
