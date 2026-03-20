"use client";

"use client";

import { motion } from "motion/react";
import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  useReactTable,
  SortingState,
  FilterFn,
} from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  ArrowDownIcon,
  ArrowUpIcon,
  ArrowUpDown,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Clock,
  Clock4,
  CheckCircle,
  XCircle,
} from "lucide-react";

import { useToast } from "@/components/ui/use-toast";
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
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import { IHorarioWithCount } from "@/interfaces/horarioInterfaces";
import { updateHorario, deleteHorario } from "@/actions/horarioActions";
import { DeleteHorarioModal } from "./DeleteHorarioModal";
import { EditHorarioModal } from "./EditHorarioModal";

const multiColumnFilter: FilterFn<IHorarioWithCount> = (row, _, value) => {
  const searchValue = String(value || "").toLowerCase();
  const codigo = String(row.original.codigo || "").toLowerCase();
  const nombre = String(row.original.nombre || "").toLowerCase();
  const tipo_horario = String(row.original.tipo_horario || "").toLowerCase();
  const aplica_a_tipo = String(row.original.aplica_a_tipo || "").toLowerCase();

  return (
    codigo.includes(searchValue) ||
    nombre.includes(searchValue) ||
    tipo_horario.includes(searchValue) ||
    aplica_a_tipo.includes(searchValue)
  );
};

interface HorariosDataTableProps {
  data: IHorarioWithCount[];
  uppercaseFields?: boolean;
}

export const HorariosDataTable = ({ data, uppercaseFields = false }: HorariosDataTableProps) => {
  const cardHover = { whileHover: { y: -4, scale: 1.01 }, whileTap: { scale: 0.99 } };
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">("all");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedHorario, setSelectedHorario] = useState<IHorarioWithCount | null>(null);
  const [selectedHorarioId, setSelectedHorarioId] = useState<number | null>(null);
  const [updatingStates, setUpdatingStates] = useState<Record<string, boolean>>({});
  const [horarios, setHorarios] = useState<IHorarioWithCount[]>(data);


  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const inputValueRef = useRef("");

  const { toast } = useToast();

  useEffect(() => {
    setHorarios(data);
  }, [data]);

  const filteredData = useMemo(() => {
    return horarios.filter((horario) => {
      if (activeFilter === "active") return horario.activo;
      if (activeFilter === "inactive") return !horario.activo;
      return true;
    });
  }, [horarios, activeFilter]);

  const totalHorarios = horarios.length;
  const horariosActivos = horarios.filter((horario) => horario.activo).length;
  const horariosInactivos = totalHorarios - horariosActivos;


  const handleSearch = useCallback((value: string) => {

    inputValueRef.current = value;


    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }


    searchTimeoutRef.current = setTimeout(() => {
      setGlobalFilter(value);
    }, 150);
  }, []);


  const handleInputChange = useCallback((value: string) => {
    setGlobalFilter(value);
    handleSearch(value);
  }, [handleSearch]);


  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);



  const handleEdit = useCallback((horarioId: number) => {
    setSelectedHorarioId(horarioId);
    setEditModalOpen(true);
  }, []);

  const handleDeleteClick = useCallback((horario: IHorarioWithCount) => {
    setSelectedHorario(horario);
    setDeleteModalOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!selectedHorario) return;

    try {
      const response = await deleteHorario(selectedHorario.id_horario);

      if (response.error) {
        toast({
          title: "Error",
          description: response.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Horario eliminado",
          description: response.message,
        });
        setHorarios((prev) => prev.filter((h) => h.id_horario !== selectedHorario.id_horario));
      }
    } catch {
      toast({
        title: "Error",
        description: "No se pudo eliminar el horario",
        variant: "destructive",
      });
    } finally {
      setDeleteModalOpen(false);
      setSelectedHorario(null);
    }
  }, [selectedHorario, toast]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteModalOpen(false);
    setSelectedHorario(null);
  }, []);

  const handleStatusChange = useCallback(
    async (horario: IHorarioWithCount, newStatus: boolean) => {
      setUpdatingStates((prev) => ({ ...prev, [horario.id_horario]: true }));

      try {
        const updateData = {
          id_horario: horario.id_horario,
          activo: newStatus,
        };

        const response = await updateHorario(updateData);

        if (response.error) {
          toast({
            title: "Error",
            description: response.message,
            variant: "destructive",
          });
        } else {
          setHorarios((prev) =>
            prev.map((h) =>
              h.id_horario === horario.id_horario ? { ...h, activo: newStatus } : h
            )
          );
        }
      } catch {
        toast({
          title: "Error",
          description: "No se pudo actualizar el estado del horario",
          variant: "destructive",
        });
      } finally {
        setUpdatingStates((prev) => ({ ...prev, [horario.id_horario]: false }));
      }
    },
    [toast]
  );

  const columns: ColumnDef<IHorarioWithCount>[] = [
    {
      accessorKey: "codigo",
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Código</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            {column.getIsSorted() === "desc" ? (
              <ArrowDownIcon className="h-4 w-4" />
            ) : column.getIsSorted() === "asc" ? (
              <ArrowUpIcon className="h-4 w-4" />
            ) : (
              <ArrowUpDown className="h-4 w-4 opacity-50" />
            )}
          </Button>
        </div>
      ),
      cell: ({ row }) => {
        const codigo = row.getValue("codigo") as string | undefined;
        return (
          <div className="font-medium">
            {codigo ? (uppercaseFields ? codigo.toUpperCase() : codigo) : "-"}
          </div>
        );
      },
    },
    {
      accessorKey: "nombre",
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Nombre</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            {column.getIsSorted() === "desc" ? (
              <ArrowDownIcon className="h-4 w-4" />
            ) : column.getIsSorted() === "asc" ? (
              <ArrowUpIcon className="h-4 w-4" />
            ) : (
              <ArrowUpDown className="h-4 w-4 opacity-50" />
            )}
          </Button>
        </div>
      ),
      cell: ({ row }) => {
        const nombre = row.getValue("nombre") as string | undefined;
        return <div>{nombre ? (uppercaseFields ? nombre.toUpperCase() : nombre) : "-"}</div>;
      },
    },
    {
      accessorKey: "tipo_horario",
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Tipo</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            {column.getIsSorted() === "desc" ? (
              <ArrowDownIcon className="h-4 w-4" />
            ) : column.getIsSorted() === "asc" ? (
              <ArrowUpIcon className="h-4 w-4" />
            ) : (
              <ArrowUpDown className="h-4 w-4 opacity-50" />
            )}
          </Button>
        </div>
      ),
      cell: ({ row }) => {
        const tipo = row.getValue("tipo_horario") as string | undefined;
        return <div>{tipo ? (uppercaseFields ? tipo.toUpperCase() : tipo) : "-"}</div>;
      },
    },
    {
      accessorKey: "aplica_a_tipo",
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Aplica a</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            {column.getIsSorted() === "desc" ? (
              <ArrowDownIcon className="h-4 w-4" />
            ) : column.getIsSorted() === "asc" ? (
              <ArrowUpIcon className="h-4 w-4" />
            ) : (
              <ArrowUpDown className="h-4 w-4 opacity-50" />
            )}
          </Button>
        </div>
      ),
      cell: ({ row }) => {
        const aplica = row.getValue("aplica_a_tipo") as string | undefined;
        return <div>{aplica ? (uppercaseFields ? aplica.toUpperCase() : aplica) : "-"}</div>;
      },
    },
    {
      accessorKey: "activo",
      header: () => <div className="text-center">Estado</div>,
      cell: ({ row }) => {
        const horario = row.original;
        const isUpdating = updatingStates[horario.id_horario] || false;
        return (
          <div className="flex justify-center">
            <Switch
              disabled={isUpdating}
              checked={horario.activo}
              onCheckedChange={(checked) => handleStatusChange(horario, checked)}
            />
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => <div className="text-center">Acciones</div>,
      cell: ({ row }) => {
        const horario = row.original;
        return (
          <div className="flex justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Abrir menú</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => handleEdit(horario.id_horario)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => handleDeleteClick(horario)}
                  className="text-red-600"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: multiColumnFilter,
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  if (!horarios || horarios.length === 0) {
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <Alert>
          <Clock className="h-4 w-4 mr-2" />
          <AlertTitle>Sin horarios</AlertTitle>
          <AlertDescription>No hay horarios disponibles para mostrar.</AlertDescription>
        </Alert>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="space-y-6 p-6"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >

      <motion.div
        className="hidden md:grid md:grid-cols-3 gap-6 mb-8"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
        }}
      >
        {[{
          key: "all",
          title: "Total Horarios",
          value: totalHorarios,
          icon: <Clock4 className="w-6 h-6 text-blue-700" />,
          bg: "bg-blue-100",
        }, {
          key: "active",
          title: "Horarios Activos",
          value: horariosActivos,
          icon: <CheckCircle className="w-6 h-6 text-green-600" />,
          bg: "bg-green-100",
        }, {
          key: "inactive",
          title: "Horarios Inactivos",
          value: horariosInactivos,
          icon: <XCircle className="w-6 h-6 text-red-600" />,
          bg: "bg-red-100",
        }].map((card) => (
          <motion.div
            key={card.key}
            className={`p-6 rounded-xl border shadow-sm cursor-pointer transition-colors ${activeFilter === card.key ? "bg-blue-50 border-blue-500" : "bg-white border-stone-200"}`}
            onClick={() => setActiveFilter(card.key as typeof activeFilter)}
            variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.3 } } }}
            {...cardHover}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-stone-500">{card.title}</p>
                <p className="text-2xl font-bold text-stone-800">{card.value}</p>
              </div>
              <div className={`${card.bg} p-3 rounded-lg`}>
                {card.icon}
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>


      <motion.div
        className="grid grid-cols-3 gap-2 mb-4 md:hidden"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
        }}
      >
        {[{
          key: "all",
          title: "Total Horarios",
          value: totalHorarios,
        }, {
          key: "active",
          title: "Horarios Activos",
          value: horariosActivos,
        }, {
          key: "inactive",
          title: "Horarios Inactivos",
          value: horariosInactivos,
        }].map((card) => (
          <motion.div
            key={card.key}
            className={`bg-white p-2 rounded-xl border shadow-sm flex flex-col justify-center cursor-pointer transition-colors ${activeFilter === card.key ? "bg-blue-50 border-blue-500" : "bg-white border-stone-200"}`}
            onClick={() => setActiveFilter(card.key as typeof activeFilter)}
            variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.3 } } }}
            {...cardHover}
          >
            <p className="text-xs font-medium text-stone-500 text-center">{card.title}</p>
            <p className="text-lg font-bold text-stone-800 text-center">{card.value}</p>
          </motion.div>
        ))}
      </motion.div>

      <div className="space-y-4">
        <motion.div
          className="flex items-center justify-end"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="relative w-72">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por código, nombre, tipo..."
              value={globalFilter}
              onChange={(e) => handleInputChange(e.target.value)}
              className="pl-8"
            />
          </div>
        </motion.div>

        <motion.div
          className="relative overflow-x-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Table>
            <TableHeader className="[&_th]:normal-case">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className={
                        header.column.id === "activo"
                          ? "sm:sticky md:sticky lg:sticky right-14 min-w-20 text-center z-20 bg-white border-l border-gray-200"
                          : header.column.id === "actions"
                            ? "sm:sticky md:sticky lg:sticky right-0 min-w-12 text-center z-20 bg-white"
                            : ""
                      }
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {/* {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => ( */}
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row, index) => (
                  <motion.tr
                    key={row.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.2,
                      delay: Math.min(index * 0.03, 0.4),
                    }}
                    data-state={row.getIsSelected() && "selected"}
                    className="hover:bg-muted/50"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={
                          cell.column.id === "activo"
                            ? "sm:sticky md:sticky lg:sticky right-14 min-w-20 z-20 bg-white border-l border-gray-200"
                            : cell.column.id === "actions"
                              ? "sm:sticky md:sticky lg:sticky right-0 min-w-12 z-20 bg-white"
                              : ""
                        }
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </motion.tr>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    {activeFilter === "all" && !globalFilter && "No hay horarios disponibles para mostrar."}
                    {activeFilter === "all" && globalFilter && `No se encontraron resultados para "${globalFilter}"`}
                    {activeFilter === "active" && `No hay horarios activos${globalFilter ? ` para "${globalFilter}"` : "."}`}
                    {activeFilter === "inactive" && `No hay horarios inactivos${globalFilter ? ` para "${globalFilter}"` : "."}`}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </motion.div>

        <motion.div
          className="flex items-center justify-between"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="text-sm text-muted-foreground">
            Página {table.getState().pagination.pageIndex + 1} de {table.getPageCount()}
          </div>
          <div className="flex items-center space-x-2">
            <motion.div whileTap={{ scale: 0.97 }}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronLeft className="mr-2 h-4 w-4" />
              </Button>
            </motion.div>
            <motion.div whileTap={{ scale: 0.97 }}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </motion.div>
          </div>
        </motion.div>

        <DeleteHorarioModal
          open={deleteModalOpen}
          horario={selectedHorario}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />

        <EditHorarioModal
          open={editModalOpen}
          onOpenChange={(open) => {
            setEditModalOpen(open);
            if (!open) {
              setSelectedHorarioId(null);
            }
          }}
          horarioId={selectedHorarioId}
        />
      </div>
    </motion.div>
  );
};