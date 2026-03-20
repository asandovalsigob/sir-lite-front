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

import { IGetTipoAdeudoResponse } from "@/interfaces/tiposAdeudoInterfaces";
import { Badge } from "@/components/ui/badge";
import { EditTipoAdeudoModal } from "@/components/recaudacion/tipos-adeudo/EditTipoAdeudoModal";
import { DeleteTipoAdeudoModal } from "@/components/recaudacion/tipos-adeudo/DeleteTipoAdeudoModal";

const multiColumnFilter: FilterFn<IGetTipoAdeudoResponse> = (row, _columnId, value) => {
  const searchValue = String(value || "").toLowerCase();
  const codigo = String(row.original.codigo || "").toLowerCase();
  const nombre = String(row.original.nombre || "").toLowerCase();
  const clasificacion = String(row.original.clasificacionIngreso || "").toLowerCase();

  return (
    codigo.includes(searchValue) ||
    nombre.includes(searchValue) ||
    clasificacion.includes(searchValue)
  );
};

interface TiposAdeudoDataTableProps {
  data: IGetTipoAdeudoResponse[];
  onDataChange: () => void;
  onPageChange: (page: number) => Promise<void>;
  currentPage: number;
  totalItems: number;
  pageSize: number;
  isLoading: boolean;
}

export function TiposAdeudoDataTable({ 
  data, 
  onDataChange, 
  onPageChange,
  currentPage,
  totalItems,
  pageSize,
  isLoading
}: TiposAdeudoDataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState("");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedTipoAdeudo, setSelectedTipoAdeudo] = useState<IGetTipoAdeudoResponse | null>(null);

  const totalPages = Math.ceil(totalItems / pageSize);
  const canPreviousPage = currentPage > 1;
  const canNextPage = currentPage < totalPages;

  const columns: ColumnDef<IGetTipoAdeudoResponse>[] = useMemo(
    () => [
      {
        accessorKey: "codigo",
        header: "Código",
        cell: ({ row }) => (
          <span className="font-medium">{row.original.codigo}</span>
        ),
      },
      {
        accessorKey: "nombre",
        header: "Nombre",
      },
      {
        accessorKey: "clasificacionIngreso",
        header: "Clasificación",
      },
      {
        accessorKey: "cuentaContable",
        header: "Cuenta Contable",
      },
      {
        id: "caracteristicas",
        header: "Características",
        cell: ({ row }) => (
          <div className="flex gap-1 flex-wrap">
            {row.original.permiteDescuentos && (
              <Badge variant="outline" className="text-xs">Descuentos</Badge>
            )}
            {row.original.requiereVehiculo && (
              <Badge variant="outline" className="text-xs">Vehículo</Badge>
            )}
            {row.original.generaRecargos && (
              <Badge variant="outline" className="text-xs">Recargos</Badge>
            )}
          </div>
        ),
      },
      {
        accessorKey: "activo",
        header: "Estado",
        cell: ({ row }) => (
          <div>
            {row.original.activo ? (
              <Badge variant="success_outline">
                <div>
                  <CheckCircle className="size-4" />
                </div>
                <span className="text-sm">Activo</span>
              </Badge>
            ) : (
              <Badge variant="destructive_outline">
                <div>
                  <XCircle className="size-4" />
                </div>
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
                  setSelectedTipoAdeudo(row.original);
                  setIsEditOpen(true);
                }}
              >
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setSelectedTipoAdeudo(row.original);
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
            placeholder="Buscar por código, nombre o clasificación..."
            value={columnFilters}
            onChange={(event) => setColumnFilters(event.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="rounded-md border">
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
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span>Cargando...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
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
                  No se encontraron resultados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Mostrando {data.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} a{" "}
          {Math.min(currentPage * pageSize, totalItems)} de {totalItems} registros
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={!canPreviousPage || isLoading}
          >
            <ChevronLeft className="h-4 w-4" />
            Anterior
          </Button>
          <span className="text-sm">
            Página {currentPage} de {totalPages || 1}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={!canNextPage || isLoading}
          >
            Siguiente
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {selectedTipoAdeudo && (
        <>
          <EditTipoAdeudoModal
            isOpen={isEditOpen}
            onOpenChange={setIsEditOpen}
            tipoAdeudo={selectedTipoAdeudo}
            onSuccess={() => {
              setIsEditOpen(false);
              onDataChange();
            }}
          />
          <DeleteTipoAdeudoModal
            isOpen={isDeleteOpen}
            onOpenChange={setIsDeleteOpen}
            tipoAdeudo={selectedTipoAdeudo}
            onSuccess={() => {
              setIsDeleteOpen(false);
              onDataChange();
            }}
          />
        </>
      )}
    </div>
  );
}
