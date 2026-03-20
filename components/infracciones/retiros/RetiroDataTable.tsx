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
  Loader2,
  Package,
  Calendar,
  Eye,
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

import { IGetRetiroResponse } from "@/interfaces/retirosInterfaces";
import { IGetYardaResponse } from "@/interfaces/yardas/yardasInterface";
import { IGetEstadoRetiroResponse } from "@/interfaces/estadosRetiroInterfaces";
import { Badge } from "@/components/ui/badge";
// components\infracciones\retiros\ViewRetiroModal.tsx
import { EditRetiroModal } from "@/components/infracciones/retiros/EditRetiroModal";
import { ViewRetiroModal } from "@/components/infracciones/retiros/ViewRetiroModal";
import { ChangeRetiroStatusModal } from "@/components/infracciones/retiros/ChangeRetiroStatusModal";
import { includesIgnoreAccents } from "@/lib/utils";
import { getRetiroById } from "@/actions/retirosActions";
import { toast } from "sonner";

const multiColumnFilter: FilterFn<IGetRetiroResponse> = (row, _columnId, value) => {
  const searchValue = String(value || "");
  const folioRetiro = String(row.original.folioRetiro || "");
  const estadoRetiro = String(row.original.estadoRetiro || "");
  const infracciones = String(row.original.infracciones?.folio || "");

  return (
    includesIgnoreAccents(folioRetiro, searchValue) ||
    includesIgnoreAccents(estadoRetiro, searchValue) ||
    includesIgnoreAccents(infracciones, searchValue)
  );
};

interface RetiroDataTableProps {
  data: IGetRetiroResponse[];
  onDataChange: () => void;
  onPageChange: (page: number) => Promise<void>;
  currentPage: number;
  totalItems: number;
  pageSize: number;
  isLoading: boolean;
  yardas?: IGetYardaResponse[];
  estadosRetiro?: IGetEstadoRetiroResponse[];
}

export function RetiroDataTable({
  data,
  onDataChange,
  onPageChange,
  currentPage,
  totalItems,
  pageSize,
  isLoading,
  yardas = [],
  estadosRetiro = [],
}: RetiroDataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState("");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isFetchingRetiro, setIsFetchingRetiro] = useState(false);
  const [selectedRetiro, setSelectedRetiro] = useState<IGetRetiroResponse | null>(null);

  const totalPages = Math.ceil(totalItems / pageSize);
  const canPreviousPage = currentPage > 1;
  const canNextPage = currentPage < totalPages;

  const handleOpenRetiro = useMemo(() => {
    return async (id: number, mode: "view" | "edit" | "status") => {
      setIsFetchingRetiro(true);
      try {
        const res = await getRetiroById(id);
        if (res.error || !res.data) {
          toast.error(res.message || "No se pudo obtener el retiro");
          return;
        }
        setSelectedRetiro(res.data);
        if (mode === "view") setIsViewOpen(true);
        if (mode === "edit") setIsEditOpen(true);
        if (mode === "status") setIsStatusModalOpen(true);
      } catch (error) {
        console.error("Error al obtener retiro:", error);
        toast.error("Error al obtener el retiro");
      } finally {
        setIsFetchingRetiro(false);
      }
    };
  }, []);

  const columns: ColumnDef<IGetRetiroResponse>[] = useMemo(
    () => [
      {
        accessorKey: "folioRetiro",
        header: "Folio de Retiro",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-blue-500" />
            <span className="font-medium">{row.original.folioRetiro}</span>
          </div>
        ),
      },
      {
        accessorKey: "infracciones.folio",
        header: "Infracción",
        cell: ({ row }) => row.original.infracciones?.folio || "-",
      },
      {
        accessorKey: "objetos_retiro.nombre",
        header: "Retiros / Garantías",
        cell: ({ row }) => (
          <Badge variant="outline">{row.original.objetos_retiro?.nombre || "-"}</Badge>
        ),
      },
      {
        accessorKey: "oficial_retiro.nombre",
        header: "Oficial Responsable",
        cell: ({ row }) => {
          const oficial = row.original.oficial_retiro;
          if (!oficial) return "-";
          return `${oficial.nombre} ${oficial.apellidoPaterno}`;
        },
      },
      {
        accessorKey: "fechaRetiro",
        header: "Fecha del Retiro",
        cell: ({ row }) => (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="h-4 w-4" />
            {new Date(row.original.fechaRetiro).toLocaleDateString("es-MX")}
          </div>
        ),
      },
      {
        accessorKey: "estadoRetiro",
        header: "Estado",
        cell: ({ row }) => {
          const estado = row.original.estados_retiro?.codigo || estadosRetiro.find(e => e.idEstadoRetiro === row.original.idEstadoRetiro)?.codigo || row.original.estadoRetiro;
          const estadoUpper = estado.toUpperCase();
          const isLiberado = estadoUpper === "LIBERADO";
          
          // Colores intuitivos basados en los códigos reales del backend
          const colorClasses: Record<string, string> = {
            LIBERADO: "bg-green-100 text-green-800 border-green-300 hover:bg-green-200",
            RETIRADO: "bg-yellow-100 text-yellow-800 border-yellow-300 hover:bg-yellow-200",
            RETENIDO_CON_ADEUDO: "bg-orange-100 text-orange-800 border-orange-300 hover:bg-orange-200",
            RETENIDO_SIN_ADEUDO: "bg-blue-100 text-blue-800 border-blue-300 hover:bg-blue-200",
          };
          
          return (
            <button
              onClick={() => {
                if (!isLiberado) {
                  handleOpenRetiro(row.original.idRetiro, "status");
                }
              }}
              className={`w-full ${!isLiberado ? "hover:opacity-80 transition-opacity cursor-pointer" : "cursor-not-allowed opacity-60"}`}
              disabled={isFetchingRetiro || isLiberado}
            >
              <Badge 
                variant="outline" 
                className={`w-full ${colorClasses[estadoUpper] || "bg-gray-100 text-gray-800 border-gray-300"}`}
              >
                <p className="w-full">{estado.replaceAll("_", " ")}</p>
                {!isLiberado && <Edit className="inline-block ml-1 size-4" />}
              </Badge>
            </button>
          );
        },
      },
      {
        accessorKey: "estadoBienes",
        header: "Estado de Bienes",
        cell: ({ row }) => row.original.estadoBienes || "-",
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
                  handleOpenRetiro(row.original.idRetiro, "view");
                }}
                disabled={isFetchingRetiro}
              >
                {isFetchingRetiro ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Eye className="mr-2 h-4 w-4" />
                )}
                Ver
              </DropdownMenuItem>
              {/* <DropdownMenuItem
                onClick={() => {
                  handleOpenRetiro(row.original.idRetiro, "edit");
                }}
                disabled={isFetchingRetiro}
              >
                {isFetchingRetiro ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Edit className="mr-2 h-4 w-4" />
                )}
                Editar
              </DropdownMenuItem> */}
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [handleOpenRetiro, estadosRetiro, isFetchingRetiro]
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
            placeholder="Buscar por folio, infracción o estado..."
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
                  No se encontraron retiros.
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

      {selectedRetiro && (
        <EditRetiroModal
          isOpen={isEditOpen}
          onOpenChange={setIsEditOpen}
          retiro={selectedRetiro}
          onSuccess={onDataChange}
          yardas={yardas}
        />
      )}

      {selectedRetiro && (
        <ViewRetiroModal
          isOpen={isViewOpen}
          onOpenChange={setIsViewOpen}
          retiro={selectedRetiro}
          estadosRetiro={estadosRetiro}
        />
      )}

      {selectedRetiro && (
        <ChangeRetiroStatusModal
          isOpen={isStatusModalOpen}
          onOpenChange={setIsStatusModalOpen}
          retiro={selectedRetiro}
          onSuccess={onDataChange}
          estadosRetiro={estadosRetiro}
        />
      )}
    </div>
  );
}
