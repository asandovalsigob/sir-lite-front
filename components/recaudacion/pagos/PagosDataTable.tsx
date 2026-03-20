"use client";

import { useMemo, useState } from "react";
import {
  ColumnDef,
  FilterFn,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  Edit,
  Loader2,
  MoreHorizontal,
  Search,
  Trash2,
} from "lucide-react";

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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { EditPagoModal } from "./EditPagoModal";
import { DeletePagoModal } from "./DeletePagoModal";
import { IGetPagoResponse } from "@/interfaces/pagosInterfaces";
import { IGetMetodoPagoResponse } from "@/interfaces/infracciones/metodosPagoInterface";
import { IGetCajaResponse } from "@/interfaces/infracciones/cajasInterface";
import { IGetTerminalResponse } from "@/interfaces/terminalesInterface";
import { Contribuyente } from "@/actions/contribuyenteActions";
import { IGetTipoAdeudoResponse } from "@/interfaces/tiposAdeudoInterfaces";

const multiColumnFilter: FilterFn<IGetPagoResponse> = (row, _columnId, value) => {
  const searchValue = String(value || "").toLowerCase();
  const folioPago = String(row.original.folioPago || "").toLowerCase();
  const referenciaPago = String(row.original.referenciaPago || "").toLowerCase();
  const contribuyenteNombre = String(row.original.contribuyentes.nombre || "").toLowerCase();
  const contribuyenteApellido = String(row.original.contribuyentes.apellidoPaterno || "").toLowerCase();

  return (
    folioPago.includes(searchValue) ||
    referenciaPago.includes(searchValue) ||
    contribuyenteNombre.includes(searchValue) ||
    contribuyenteApellido.includes(searchValue)
  );
};

interface PagosDataTableProps {
  data: IGetPagoResponse[];
  onDataChange: () => Promise<void>;
  onPageChange: (page: number) => Promise<void>;
  currentPage: number;
  totalItems: number;
  pageSize: number;
  isLoading: boolean;
  metodosPago: IGetMetodoPagoResponse[];
  cajas: IGetCajaResponse[];
  terminales: IGetTerminalResponse[];
  contribuyentes: Contribuyente[];
  tiposAdeudo: IGetTipoAdeudoResponse[];
}

export function PagosDataTable({
  data,
  onDataChange,
  onPageChange,
  currentPage,
  totalItems,
  pageSize,
  isLoading,
  metodosPago,
  cajas,
  terminales,
  contribuyentes,
  tiposAdeudo,
}: PagosDataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState("");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedPago, setSelectedPago] = useState<IGetPagoResponse | null>(null);

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const canPreviousPage = currentPage > 1;
  const canNextPage = currentPage < totalPages;

  const columns: ColumnDef<IGetPagoResponse>[] = useMemo(
    () => [
      { accessorKey: "folioPago", header: "Folio" },
      {
        accessorKey: "contribuyentes",
        header: "Contribuyente",
        cell: ({ row }) => {
          const contribuyente = row.original.contribuyentes;
          return `${contribuyente.nombre} ${contribuyente.apellidoPaterno || ""}`.trim();
        },
      },
      { accessorKey: "metodos_pago.nombre", header: "Método de Pago" },
      {
        accessorKey: "total",
        header: "Total",
        cell: ({ row }) => `$${parseFloat(row.original.total).toFixed(2)}`,
      },
      {
        accessorKey: "fechaPago",
        header: "Fecha de Pago",
        cell: ({ row }) => new Date(row.original.fechaPago).toLocaleDateString("es-MX"),
      },
      {
        accessorKey: "estadoPago",
        header: "Estado",
        cell: ({ row }) => {
          const estado = row.original.estadoPago;
          const variant =
            estado === "procesado"
              ? "success_outline"
              : estado === "cancelado"
              ? "destructive_outline"
              : "default";
          return <Badge variant={variant}>{estado.charAt(0).toUpperCase() + estado.slice(1)}</Badge>;
        },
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
                  setSelectedPago(row.original);
                  setIsEditOpen(true);
                }}
              >
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setSelectedPago(row.original);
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
            placeholder="Buscar por folio, referencia o contribuyente..."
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
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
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
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No se encontraron pagos.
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

      {selectedPago && (
        <>
          <EditPagoModal
            isOpen={isEditOpen}
            onOpenChange={setIsEditOpen}
            pago={selectedPago}
            onSuccess={onDataChange}
            metodosPago={metodosPago}
            cajas={cajas}
            terminales={terminales}
            contribuyentes={contribuyentes}
            tiposAdeudo={tiposAdeudo}
          />
          <DeletePagoModal
            isOpen={isDeleteOpen}
            onOpenChange={setIsDeleteOpen}
            pago={selectedPago}
            onSuccess={onDataChange}
          />
        </>
      )}
    </div>
  );
}
