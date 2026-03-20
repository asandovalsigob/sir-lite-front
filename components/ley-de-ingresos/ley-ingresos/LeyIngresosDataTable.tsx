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

import { IGetLeyIngresosResponse } from "@/interfaces/leyIngresosInterfaces";
import { Badge } from "@/components/ui/badge";
import { EditLeyIngresosModal } from "@/components/ley-de-ingresos/ley-ingresos/EditLeyIngresosModal";
import { DeleteLeyIngresosModal } from "@/components/ley-de-ingresos/ley-ingresos/DeleteLeyIngresosModal";
import { includesIgnoreAccents } from "@/lib/utils";

const multiColumnFilter: FilterFn<IGetLeyIngresosResponse> = (row, _columnId, value) => {
    const searchValue = String(value || "");
    const numeroLey = String(row.original.numeroLey || "");
    const anioVigencia = String(row.original.anioVigencia || "");

    return (
        includesIgnoreAccents(numeroLey, searchValue) ||
        includesIgnoreAccents(anioVigencia, searchValue)
    );
};

interface LeyIngresosDataTableProps {
    data: IGetLeyIngresosResponse[];
    onDataChange: () => void;
    onPageChange: (page: number) => Promise<void>;
    currentPage: number;
    totalItems: number;
    pageSize: number;
    isLoading: boolean;
}

export function LeyIngresosDataTable({ 
    data, 
    onDataChange, 
    onPageChange,
    currentPage,
    totalItems,
    pageSize,
    isLoading
}: LeyIngresosDataTableProps) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState("");
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedLeyIngresos, setSelectedLeyIngresos] = useState<IGetLeyIngresosResponse | null>(null);

    const totalPages = Math.ceil(totalItems / pageSize);
    const canPreviousPage = currentPage > 1;
    const canNextPage = currentPage < totalPages;

    const columns: ColumnDef<IGetLeyIngresosResponse>[] = useMemo(
        () => [
            {
                accessorKey: "anioVigencia",
                header: "Año",
            },
            {
                accessorKey: "numeroLey",
                header: "Número de Ley",
            },
            {
                accessorKey: "fechaAprobacion",
                header: "Aprobación",
                cell: ({ row }) => {
                    const date = new Date(row.original.fechaAprobacion);
                    return date.toLocaleDateString('es-ES');
                }
            },
            {
                accessorKey: "fechaPublicacion",
                header: "Publicación",
                cell: ({ row }) => {
                    const date = new Date(row.original.fechaPublicacion);
                    return date.toLocaleDateString('es-ES');
                }
            },
            {
                accessorKey: "esVigente",
                header: "Estado",
                cell: ({ row }) => (
                    <div>
                        {row.original.esVigente ? (
                            <Badge variant="success_outline">
                                <div className="flex items-center gap-1">
                                    <CheckCircle className="size-4" />
                                    <span className="text-sm">Vigente</span>
                                </div>
                            </Badge>
                        ) : (
                            <Badge variant="destructive_outline">
                                <div className="flex items-center gap-1">
                                    <XCircle className="size-4" />
                                    <span className="text-sm">No Vigente</span>
                                </div>
                            </Badge>
                        )}
                    </div>
                ),
            },
            {
                accessorKey: "activa",
                header: "Activa",
                cell: ({ row }) => (
                    <div>
                        {row.original.activa ? (
                            <Badge variant="success_outline">
                                <div className="flex items-center gap-1">
                                    <CheckCircle className="size-4" />
                                    <span className="text-sm">Activa</span>
                                </div>
                            </Badge>
                        ) : (
                            <Badge variant="destructive_outline">
                                <div className="flex items-center gap-1">
                                    <XCircle className="size-4" />
                                    <span className="text-sm">Inactiva</span>
                                </div>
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
                                    setSelectedLeyIngresos(row.original);
                                    setIsEditOpen(true);
                                }}
                            >
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => {
                                    setSelectedLeyIngresos(row.original);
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
                        placeholder="Buscar por número de ley o año..."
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
                                    No se encontraron leyes de ingresos.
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

            {selectedLeyIngresos && (
                <>
                    <EditLeyIngresosModal
                        isOpen={isEditOpen}
                        onOpenChange={setIsEditOpen}
                        leyIngresos={selectedLeyIngresos}
                        onSuccess={onDataChange}
                    />
                    <DeleteLeyIngresosModal
                        isOpen={isDeleteOpen}
                        onOpenChange={setIsDeleteOpen}
                        leyIngresos={selectedLeyIngresos}
                        onSuccess={onDataChange}
                    />
                </>
            )}
        </div>
    );
}
