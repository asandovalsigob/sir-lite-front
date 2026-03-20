"use client";

import {
    ColumnDef,
    FilterFn,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getSortedRowModel,
    SortingState,
    useReactTable,
} from "@tanstack/react-table";
import {
    AlertCircle,
    CheckCircle,
    ChevronLeft,
    ChevronRight,
    Edit,
    Hash,
    Loader2,
    MoreHorizontal,
    Search,
    Settings,
    Trash2,
    User,
    Users,
    XCircle
} from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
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

import { DeleteOficialModal } from "@/components/infracciones/oficiales/DeleteOficialModal";
import { EditOficialModal } from "@/components/infracciones/oficiales/EditOficialModal";
import { Badge } from "@/components/ui/badge";
import { IGetOficialResponse } from "@/interfaces/vehicular/oficialesInterface";
import { includesIgnoreAccents } from "@/lib/utils";

const multiColumnFilter: FilterFn<IGetOficialResponse> = (row, _columnId, value) => {
    const searchValue = String(value || "");
    const numeroOficial = String(row.original.numeroOficial || "");
    const nombre = String(row.original.nombre || "");
    const apellidoPaterno = String(row.original.apellidoPaterno || "");
    const apellidoMaterno = String(row.original.apellidoMaterno || "");

    return (
        includesIgnoreAccents(numeroOficial, searchValue) ||
        includesIgnoreAccents(nombre, searchValue) ||
        includesIgnoreAccents(apellidoPaterno, searchValue) ||
        includesIgnoreAccents(apellidoMaterno, searchValue)
    );
};

interface OficialesDataTableProps {
    data: IGetOficialResponse[];
    onDataChange: () => void;
    onPageChange: (page: number) => Promise<void>;
    currentPage: number;
    totalItems: number;
    pageSize: number;
    isLoading: boolean;
}

export function OficialesDataTable({
    data,
    onDataChange,
    onPageChange,
    currentPage,
    totalItems,
    pageSize,
    isLoading
}: OficialesDataTableProps) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState("");
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedOficial, setSelectedOficial] = useState<IGetOficialResponse | null>(null);

    const totalPages = Math.ceil(totalItems / pageSize);
    const canPreviousPage = currentPage > 1;
    const canNextPage = currentPage < totalPages;

    const columns: ColumnDef<IGetOficialResponse>[] = useMemo(
        () => [
            {
                accessorKey: "numeroOficial",
                header: () => (
                    <div className="flex items-center gap-2">
                        <Hash className="h-4 w-4" />
                        <span>Número</span>
                    </div>
                ),
                cell: ({ row }) => (
                    <div className="flex items-center gap-2">
                        <span>{row.original.numeroOficial}</span>
                    </div>
                ),
            },
            {
                accessorKey: "nombre",
                header: () => (
                    <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span>Nombre</span>
                    </div>
                ),
                cell: ({ row }) => (
                    <div className="flex items-center gap-2">
                        <span>{row.original.nombre} {row.original.apellidoPaterno} {row.original.apellidoMaterno}</span>
                    </div>
                ),
            },
            // {
            //     accessorKey: "apellidoPaterno",
            //     header: "Apellido Paterno",
            // },
            // {
            //     accessorKey: "apellidoMaterno",
            //     header: "Apellido Materno",
            // },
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
                accessorKey: "_count.infracciones",
                header: () => (
                    <div className="flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" />
                        <span>Infracciones</span>
                    </div>
                ),
                cell: ({ row }) => (
                    <div className="flex items-center gap-2">
                        <Badge variant="outline">{row.original._count.infracciones}</Badge>
                    </div>
                ),
            },
            {
                id: "actions",
                header: () => (
                    <div className="flex items-center gap-2">
                        <Settings className="h-4 w-4" />
                        <span>Acciones</span>
                    </div>
                ),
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
                                    setSelectedOficial(row.original);
                                    setIsEditOpen(true);
                                }}
                            >
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => {
                                    setSelectedOficial(row.original);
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
                        placeholder="Buscar por número, nombre o apellidos..."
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
                            <TableRow key={headerGroup.id} className="bg-gray-50">
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id} className="font-semibold">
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
                                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"} className="hover:bg-gray-50">
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-24 text-center text-gray-500">
                                    <div className="flex flex-col items-center gap-2">
                                        <Users className="h-8 w-8 text-gray-300" />
                                        <span>No se encontraron oficiales.</span>
                                    </div>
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
                        className="gap-2"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        Anterior
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPageChange(currentPage + 1)}
                        disabled={!canNextPage || isLoading}
                        className="gap-2"
                    >
                        Siguiente
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {selectedOficial && (
                <>
                    <EditOficialModal
                        isOpen={isEditOpen}
                        onOpenChange={setIsEditOpen}
                        oficial={selectedOficial}
                        onSuccess={onDataChange}
                    />
                    <DeleteOficialModal
                        isOpen={isDeleteOpen}
                        onOpenChange={setIsDeleteOpen}
                        oficial={selectedOficial}
                        onSuccess={onDataChange}
                    />
                </>
            )}
        </div>
    );
}
