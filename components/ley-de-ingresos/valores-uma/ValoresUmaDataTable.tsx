"use client";

import { useState, useMemo, useCallback } from "react";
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
    Loader2,
    CheckCircle,
    XCircle,
    Calendar,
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

import { IGetValorUmaResponse } from "@/interfaces/valoresUmaInterfaces";
import { Badge } from "@/components/ui/badge";
import { EditValorUmaModal } from "@/components/ley-de-ingresos/valores-uma/EditValorUmaModal";
import { activateValorUma, deactivateValorUma } from "@/actions/valoresUmaActions";
import { useToast } from "@/components/ui/use-toast";
import { useSession } from "next-auth/react";
import { includesIgnoreAccents } from "@/lib/utils";

const multiColumnFilter: FilterFn<IGetValorUmaResponse> = (row, _columnId, value) => {
    const searchValue = String(value || "");
    const anio = String(row.original.anio || "");
    const diarioOficial = String(row.original.diarioOficial || "");

    return (
        includesIgnoreAccents(anio, searchValue) ||
        includesIgnoreAccents(diarioOficial, searchValue)
    );
};

interface ValoresUmaDataTableProps {
    data: IGetValorUmaResponse[];
    onDataChange: () => void;
    isLoading: boolean;
}

export function ValoresUmaDataTable({ 
    data, 
    onDataChange,
    isLoading: initialLoading
}: ValoresUmaDataTableProps) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState("");
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [selectedValor, setSelectedValor] = useState<IGetValorUmaResponse | null>(null);
    const [isTogglingVigencia, setIsTogglingVigencia] = useState(false);
    const { toast } = useToast();
    const { data: session } = useSession();
    const isLoading = initialLoading || isTogglingVigencia;

    const handleToggleVigencia = useCallback(async (valor: IGetValorUmaResponse) => {
        if (!session?.user?.id_user) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "No se pudo obtener la información del usuario",
            });
            return;
        }

        setIsTogglingVigencia(true);
        try {
            // Si el valor ya es vigente, no hacer nada (solo uno puede serlo)
            if (valor.esVigente) {
                toast({
                    variant: "default",
                    title: "Información",
                    description: "Este valor ya es vigente",
                });
                return;
            }

            // Encontrar el valor vigente actual
            const valorVigenteActual = data.find(v => v.esVigente);

            // Si existe uno vigente, desactivarlo
            if (valorVigenteActual) {
                const deactivateResult = await deactivateValorUma(
                    String(valorVigenteActual.idValorUma),
                    String(session.user.id_user)
                );

                if (deactivateResult.error) {
                    toast({
                        variant: "destructive",
                        title: "Error",
                        description: "No se pudo desactivar el valor anterior",
                    });
                    return;
                }
            }

            // Activar el nuevo valor
            const activateResult = await activateValorUma(String(valor.idValorUma), String(session.user.id_user));

            if (activateResult.error) {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: activateResult.message,
                });
                return;
            }

            toast({
                title: "Éxito",
                description: `Valor UMA del año ${valor.anio} activado`,
            });

            onDataChange();
        } finally {
            setIsTogglingVigencia(false);
        }
    }, [data, session, toast, onDataChange]);

    const columns: ColumnDef<IGetValorUmaResponse>[] = useMemo(
        () => [
            {
                accessorKey: "anio",
                header: "Año",
                cell: ({ row }) => (
                    <span className="font-semibold">{row.original.anio}</span>
                ),
            },
            {
                accessorKey: "valorDiario",
                header: "Valor Diario",
                cell: ({ row }) => (
                    <div className="flex items-center gap-1">
                        <span>${parseFloat(String(row.original.valorDiario)).toFixed(2)}</span>
                    </div>
                ),
            },
            {
                accessorKey: "valorMensual",
                header: "Valor Mensual",
                cell: ({ row }) => (
                    <div className="flex items-center gap-1">
                        <span>${parseFloat(String(row.original.valorMensual)).toFixed(2)}</span>
                    </div>
                ),
            },
            {
                accessorKey: "valorAnual",
                header: "Valor Anual",
                cell: ({ row }) => (
                    <div className="flex items-center gap-1">
                        <span>${parseFloat(String(row.original.valorAnual)).toFixed(2)}</span>
                    </div>
                ),
            },
            {
                accessorKey: "fechaVigencia",
                header: "Vigencia",
                cell: ({ row }) => (
                    <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4 text-gray-600" />
                        <span>{new Date(row.original.fechaVigencia).toLocaleDateString('es-MX')}</span>
                    </div>
                ),
            },
            {
                accessorKey: "esVigente",
                header: "Estado",
                cell: ({ row }) => (
                    <div className="flex items-center gap-2">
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
                                    <span className="text-sm">Inactivo</span>
                                </div>
                            </Badge>
                        )}
                        {!row.original.esVigente && (
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleToggleVigencia(row.original)}
                                disabled={isTogglingVigencia}
                                className="h-7 w-7 p-0"
                                title="Activar este valor UMA"
                            >
                                <CheckCircle className="h-4 w-4 text-green-600" />
                            </Button>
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
                                    setSelectedValor(row.original);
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
        [handleToggleVigencia, isTogglingVigencia]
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
                        placeholder="Buscar por año o diario oficial..."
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
                                        No hay valores UMA registrados.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                <div className="text-sm text-muted-foreground">
                    Total: {data.length} registros
                </div>
            </div>

            {selectedValor && (
                <EditValorUmaModal
                    isOpen={isEditOpen}
                    onOpenChange={setIsEditOpen}
                    onSuccess={() => {
                        setIsEditOpen(false);
                        onDataChange();
                    }}
                    valor={selectedValor}
                />
            )}
        </>
    );
}
