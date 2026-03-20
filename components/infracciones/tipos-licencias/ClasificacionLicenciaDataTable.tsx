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

import { IGetClasificacionLicenciaResponse } from "@/interfaces/clasificacionLicenciaInterfaces";
import { Badge } from "@/components/ui/badge";
import { EditClasificacionLicenciaModal } from "@/components/infracciones/tipos-licencias/EditClasificacionLicenciaModal";
import { DeleteClasificacionLicenciaModal } from "@/components/infracciones/tipos-licencias/DeleteClasificacionLicenciaModal";

const multiColumnFilter: FilterFn<IGetClasificacionLicenciaResponse> = (row, _columnId, value) => {
    const searchValue = String(value || "").toLowerCase();
    const nombre = String(row.original.nombre || "").toLowerCase();
    const descripcion = String(row.original.descripcion || "").toLowerCase();

    return (
        nombre.includes(searchValue) ||
        descripcion.includes(searchValue)
    );
};

interface ClasificacionLicenciaDataTableProps {
    data: IGetClasificacionLicenciaResponse[];
    onDataChange: () => void;
    onPageChange: (page: number) => Promise<void>;
    currentPage: number;
    totalItems: number;
    pageSize: number;
    isLoading: boolean;
}

export function ClasificacionLicenciaDataTable({ 
    data, 
    onDataChange, 
    onPageChange,
    currentPage,
    totalItems,
    pageSize,
    isLoading
}: ClasificacionLicenciaDataTableProps) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState("");
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedClasificacion, setSelectedClasificacion] = useState<IGetClasificacionLicenciaResponse | null>(null);

    const totalPages = Math.ceil(totalItems / pageSize);
    const canPreviousPage = currentPage > 1;
    const canNextPage = currentPage < totalPages;

    const columns: ColumnDef<IGetClasificacionLicenciaResponse>[] = useMemo(
        () => [
            {
                accessorKey: "nombre",
                header: "Nombre",
            },
            {
                accessorKey: "descripcion",
                header: "Descripción",
                cell: ({ row }) => (
                    <div className="max-w-md truncate" title={row.original.descripcion}>
                        {row.original.descripcion}
                    </div>
                ),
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
                accessorKey: "_count.infractores_no_registrados",
                header: "Infractores",
                cell: ({ row }) => row.original._count.infractores_no_registrados,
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
                                    setSelectedClasificacion(row.original);
                                    setIsEditOpen(true);
                                }}
                            >
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => {
                                    setSelectedClasificacion(row.original);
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
                        placeholder="Buscar por nombre o descripción..."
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
                                    No se encontraron tipos de licencias.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                    Mostrando {table.getRowModel().rows.length} de {totalItems} registros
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
                    <span className="flex items-center px-3 text-sm">
                        Página {currentPage} de {totalPages || 1}
                    </span>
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

            {selectedClasificacion && (
                <>
                    <EditClasificacionLicenciaModal
                        isOpen={isEditOpen}
                        onOpenChange={setIsEditOpen}
                        clasificacion={selectedClasificacion}
                        onSuccess={onDataChange}
                    />
                    <DeleteClasificacionLicenciaModal
                        isOpen={isDeleteOpen}
                        onOpenChange={setIsDeleteOpen}
                        clasificacion={selectedClasificacion}
                        onSuccess={onDataChange}
                    />
                </>
            )}
        </div>
    );
}
