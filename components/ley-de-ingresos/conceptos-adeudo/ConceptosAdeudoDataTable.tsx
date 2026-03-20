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

import { IGetConceptoAdeudoResponse } from "@/interfaces/conceptosAdeudoInterfaces";
import { IGetTipoAdeudoResponse } from "@/interfaces/tiposAdeudoInterfaces";
import { IGetLeyIngresosResponse } from "@/interfaces/leyIngresosInterfaces";
import { IGetArticuloLeyResponse } from "@/interfaces/articulosLeyIngresosInterfaces";
import { IGetFundamentoLegalResponse } from "@/interfaces/fundamentosLegalesInterfaces";
import { Badge } from "@/components/ui/badge";
import { EditConceptoAdeudoModal } from "@/components/ley-de-ingresos/conceptos-adeudo/EditConceptoAdeudoModal";
import { DeleteConceptoAdeudoModal } from "@/components/ley-de-ingresos/conceptos-adeudo/DeleteConceptoAdeudoModal";
import { includesIgnoreAccents } from "@/lib/utils";

const multiColumnFilter: FilterFn<IGetConceptoAdeudoResponse> = (row, _columnId, value) => {
    const searchValue = String(value || "");
    const codigo = String(row.original.codigo || "");
    const nombre = String(row.original.nombre || "");

    return (
        includesIgnoreAccents(codigo, searchValue) ||
        includesIgnoreAccents(nombre, searchValue)
    );
};

interface ConceptosAdeudoDataTableProps {
    data: IGetConceptoAdeudoResponse[];
    onDataChange: () => void;
    onPageChange: (page: number) => Promise<void>;
    currentPage: number;
    totalItems: number;
    pageSize: number;
    isLoading: boolean;
    tiposAdeudo: IGetTipoAdeudoResponse[];
    leyes: IGetLeyIngresosResponse[];
    articulos: IGetArticuloLeyResponse[];
    fundamentos: IGetFundamentoLegalResponse[];
}

export function ConceptosAdeudoDataTable({ 
    data, 
    onDataChange, 
    onPageChange,
    currentPage,
    totalItems,
    pageSize,
    isLoading,
    tiposAdeudo,
    leyes,
    articulos,
    fundamentos,
}: ConceptosAdeudoDataTableProps) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState("");
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedConcepto, setSelectedConcepto] = useState<IGetConceptoAdeudoResponse | null>(null);

    const totalPages = Math.ceil(totalItems / pageSize);
    const canPreviousPage = currentPage > 1;
    const canNextPage = currentPage < totalPages;

    const columns: ColumnDef<IGetConceptoAdeudoResponse>[] = useMemo(
        () => [
            {
                accessorKey: "codigo",
                header: "Código",
                cell: ({ row }) => (
                    <span className="font-mono text-sm font-semibold">
                        {row.original.codigo}
                    </span>
                ),
            },
            {
                accessorKey: "nombre",
                header: "Nombre",
            },
            {
                accessorKey: "umaMinimo",
                header: "UMA Mín.",
            },
            {
                accessorKey: "umaMaximo",
                header: "UMA Máx.",
            },
            {
                accessorKey: "periodoVigencia",
                header: "Período",
                cell: ({ row }) => `${row.original.periodoVigencia}`,
            },
            {
                accessorKey: "tipoCalculo",
                header: "Tipo Cálculo",
                cell: ({ row }) => (
                    <Badge variant="outline">{row.original.tipoCalculo}</Badge>
                ),
            },
            // {
            //     accessorKey: "montoFijo",
            //     header: "Monto Fijo",
            //     cell: ({ row }) => (
            //         <div className="flex items-center gap-1">
            //             <DollarSign className="h-4 w-4 text-green-600" />
            //             <span>${(typeof row.original.montoFijo === 'number' ? row.original.montoFijo.toFixed(2) : "0.00")}</span>
            //         </div>
            //     ),
            // },
            {
                accessorKey: "vigente",
                header: "Estado",
                cell: ({ row }) => (
                    <div>
                        {row.original.vigente ? (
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
                                    <span className="text-sm">Inactivo</span>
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
                                    setSelectedConcepto(row.original);
                                    setIsEditOpen(true);
                                }}
                            >
                                <Edit className="mr-2 h-4 w-4" />
                                Editar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => {
                                    setSelectedConcepto(row.original);
                                    setIsDeleteOpen(true);
                                }}
                                className="text-red-600"
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Desactivar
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
        state: {
            sorting,
            globalFilter: columnFilters,
        },
        onSortingChange: setSorting,
        onGlobalFilterChange: setColumnFilters,
        globalFilterFn: multiColumnFilter,
    });

    return (
        <>
            <div className="space-y-4 bg-white p-4 rounded-lg shadow-sm">
                <div className="flex items-center gap-2">
                    <Search className="h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Buscar por código o nombre..."
                        value={columnFilters}
                        onChange={(e) => setColumnFilters(e.target.value)}
                        className="h-8"
                    />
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
                                        No hay conceptos de adeudo.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                        Página {currentPage} de {totalPages} • Total: {totalItems} registros
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onPageChange(currentPage - 1)}
                            disabled={!canPreviousPage || isLoading}
                        >
                            <ChevronLeft className="h-4 w-4 mr-1" />
                            Anterior
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onPageChange(currentPage + 1)}
                            disabled={!canNextPage || isLoading}
                        >
                            Siguiente
                            <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                    </div>
                </div>
            </div>

            {selectedConcepto && (
                <>
                    <EditConceptoAdeudoModal
                        isOpen={isEditOpen}
                        onOpenChange={setIsEditOpen}
                        onSuccess={() => {
                            setIsEditOpen(false);
                            onDataChange();
                        }}
                        concepto={selectedConcepto}
                        tiposAdeudo={tiposAdeudo}
                        leyes={leyes}
                        articulos={articulos}
                        fundamentos={fundamentos}
                    />
                    <DeleteConceptoAdeudoModal
                        isOpen={isDeleteOpen}
                        onOpenChange={setIsDeleteOpen}
                        onSuccess={() => {
                            setIsDeleteOpen(false);
                            onDataChange();
                        }}
                        concepto={selectedConcepto}
                    />
                </>
            )}
        </>
    );
}
