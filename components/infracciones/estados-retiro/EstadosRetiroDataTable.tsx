"use client";

import { useMemo, useState } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  FilterFn,
} from "@tanstack/react-table";
import {
  CheckCircle,
  Edit,
  Loader2,
  MoreHorizontal,
  Search,
  XCircle,
} from "lucide-react";

import { IGetEstadoRetiroResponse } from "@/interfaces/estadosRetiroInterfaces";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EditEstadoRetiroModal } from "@/components/infracciones/estados-retiro/EditEstadoRetiroModal";

const multiColumnFilter: FilterFn<IGetEstadoRetiroResponse> = (row, _columnId, value) => {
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

interface EstadosRetiroDataTableProps {
  data: IGetEstadoRetiroResponse[];
  onDataChange: () => void;
  isLoading: boolean;
}

export function EstadosRetiroDataTable({ data, onDataChange, isLoading }: EstadosRetiroDataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedEstado, setSelectedEstado] = useState<IGetEstadoRetiroResponse | null>(null);

  const columns: ColumnDef<IGetEstadoRetiroResponse>[] = useMemo(
    () => [
      {
        accessorKey: "codigo",
        header: "Código",
      },
      {
        accessorKey: "nombre",
        header: "Nombre",
      },
      {
        accessorKey: "descripcion",
        header: "Descripción",
        cell: ({ row }) => (
          <span className="line-clamp-2 text-sm text-muted-foreground">
            {row.original.descripcion}
          </span>
        ),
      },
      {
        accessorKey: "activo",
        header: "Estado",
        cell: ({ row }) => (
          row.original.activo ? (
            <Badge variant="success_outline" className="gap-1">
              <CheckCircle className="h-4 w-4" />
              Activo
            </Badge>
          ) : (
            <Badge variant="destructive_outline" className="gap-1">
              <XCircle className="h-4 w-4" />
              Inactivo
            </Badge>
          )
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
                  setSelectedEstado(row.original);
                  setIsEditOpen(true);
                }}
              >
                <Edit className="mr-2 h-4 w-4" />
                Editar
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
      globalFilter,
    },
    globalFilterFn: multiColumnFilter,
  });

  return (
    <div className="w-full space-y-4 rounded-lg bg-white p-4 shadow">
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Buscar por código, nombre o descripción"
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border">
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
                  No se encontraron estados de retiro.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {selectedEstado && (
        <EditEstadoRetiroModal
          isOpen={isEditOpen}
          onOpenChange={setIsEditOpen}
          estado={selectedEstado}
          onSuccess={onDataChange}
        />
      )}
    </div>
  );
}
