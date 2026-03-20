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

import { IGetDescuentoResponse } from "@/interfaces/ley-de-ingresos/descuentosInterface";
import { Badge } from "@/components/ui/badge";
import { EditDescuentoModal } from "@/components/ley-de-ingresos/descuentos/EditDescuentoModal";
import { DeleteDescuentoModal } from "@/components/ley-de-ingresos/descuentos/DeleteDescuentoModal";

const multiColumnFilter: FilterFn<IGetDescuentoResponse> = (row, _columnId, value) => {
    const searchValue = String(value || "").toLowerCase();
    const codigo = String(row.original.codigo || "").toLowerCase();
    const nombre = String(row.original.nombre || "").toLowerCase();
    const tipoDescuento = String(row.original.tipoDescuento || "").toLowerCase();

    return (
        codigo.includes(searchValue) ||
        nombre.includes(searchValue) ||
        tipoDescuento.includes(searchValue)
    );
};

interface DescuentosDataTableProps {
    data: IGetDescuentoResponse[];
    onDataChange: () => void;
    onPageChange: (page: number) => Promise<void>;
    currentPage: number;
    totalItems: number;
    pageSize: number;
    isLoading: boolean;
}

export function DescuentosDataTable({
    data,
    onDataChange,
    onPageChange,
    currentPage,
    totalItems,
    pageSize,
    isLoading
}: DescuentosDataTableProps) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState("");
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedDescuento, setSelectedDescuento] = useState<IGetDescuentoResponse | null>(null);

    const formatSnakeText = (value: string) =>
        value
            .split("_")
            .filter(Boolean)
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(" ");

    const totalPages = Math.ceil(totalItems / pageSize);
    const canPreviousPage = currentPage > 1;
    const canNextPage = currentPage < totalPages;

    const columns: ColumnDef<IGetDescuentoResponse>[] = useMemo(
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
                accessorKey: "tipoDescuento",
                header: "Tipo",
                cell: ({ row }) => (
                    <Badge variant="outline">
                        {formatSnakeText(row.original.tipoDescuento)}
                    </Badge>
                ),
            },
            {
                accessorKey: "tipoCalculo",
                header: "Cálculo",
                cell: ({ row }) => (
                    <span className="capitalize">{row.original.tipoCalculo}</span>
                ),
            },
            {
                accessorKey: "valor",
                header: "Valor",
                cell: ({ row }) => {
                    const valor = row.original.valor;
                    const tipoCalculo = row.original.tipoCalculo;
                    return tipoCalculo === "porcentaje" ? `${valor}%` : `$${valor}`;
                },
            },
            {
                accessorKey: "activo",
                header: "Estado",
                cell: ({ row }) => (
                    <div className="">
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
                                    setSelectedDescuento(row.original);
                                    setIsEditOpen(true);
                                }}
                            >
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => {
                                    setSelectedDescuento(row.original);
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
                        placeholder="Buscar por código, nombre o tipo..."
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
                                    No se encontraron descuentos.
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

            {selectedDescuento && (
                <>
                    <EditDescuentoModal
                        isOpen={isEditOpen}
                        onOpenChange={setIsEditOpen}
                        descuento={selectedDescuento}
                        onSuccess={onDataChange}
                    />
                    <DeleteDescuentoModal
                        isOpen={isDeleteOpen}
                        onOpenChange={setIsDeleteOpen}
                        descuento={selectedDescuento}
                        onSuccess={onDataChange}
                    />
                </>
            )}
        </div>
    );
}
