"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { motion } from "motion/react";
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
  Copy,
  Zap,
  CheckCircle,
  XCircle,
  AlertTriangle,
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

import { IAccion } from "@/interfaces/accionInterfaces";
import { updateAccion, deleteAccion } from "@/actions/accionActions";
import { DeleteAccionModal } from "./DeleteAccionModal";
import { EditAccionModal } from "./EditAccionModal";
import { DuplicateAccionModal } from "./DuplicateAccionModal";
import { includesIgnoreAccents } from "@/lib/utils";

const multiColumnFilter: FilterFn<IAccion> = (row, _, value) => {
  const searchValue = String(value || "");
  const codigo = String(row.original.codigo || "");
  const nombre = String(row.original.nombre || "");
  const modulo = String(row.original.modulo?.nombre || "");
  const nivelCriticidad = String(row.original.nivel_criticidad || "");

  return (
    includesIgnoreAccents(codigo, searchValue) ||
    includesIgnoreAccents(nombre, searchValue) ||
    includesIgnoreAccents(modulo, searchValue) ||
    includesIgnoreAccents(nivelCriticidad, searchValue)
  );
};

interface AccionesDataTableProps {
  data: IAccion[];
  uppercaseFields?: boolean;
}

export const AccionesDataTable = ({ data, uppercaseFields = false }: AccionesDataTableProps) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive" | "requiresAuth">("all");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [selectedAccion, setSelectedAccion] = useState<IAccion | null>(null);
  const [selectedAccionId, setSelectedAccionId] = useState<number | null>(null);
  const [updatingStates, setUpdatingStates] = useState<Record<string, boolean>>({});
  const [acciones, setAcciones] = useState<IAccion[]>(data);


  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const inputValueRef = useRef("");

  const { toast } = useToast();

  useEffect(() => {
    setAcciones(data);
  }, [data]);

  const filteredData = useMemo(() => {
    return acciones.filter((accion) => {
      if (activeFilter === "active") return accion.activo;
      if (activeFilter === "inactive") return !accion.activo;
      if (activeFilter === "requiresAuth") return accion.requiere_autorizacion;
      return true;
    });
  }, [acciones, activeFilter]);

  const totalAcciones = acciones.length;
  const accionesActivas = acciones.filter((accion) => accion.activo).length;
  const accionesInactivas = totalAcciones - accionesActivas;
  const accionesConAutorizacion = acciones.filter((accion) => accion.requiere_autorizacion).length;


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



  const handleEdit = useCallback((accionId: number) => {
    setSelectedAccionId(accionId);
    setEditModalOpen(true);
  }, []);

  const handleDuplicate = useCallback((accion: IAccion) => {
    setSelectedAccion(accion);
    setDuplicateModalOpen(true);
  }, []);

  const handleDeleteClick = useCallback((accion: IAccion) => {
    setSelectedAccion(accion);
    setDeleteModalOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!selectedAccion) {
      return;
    }

    try {
      const response = await deleteAccion(selectedAccion.id_modulo_accion);

      if (response.error) {
        toast({
          title: "Error",
          description: response.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Acción eliminada",
          description: response.message,
        });
        setAcciones((prev) => prev.filter((acc) => acc.id_modulo_accion !== selectedAccion.id_modulo_accion));
      }
    } catch {
      toast({
        title: "Error",
        description: "No se pudo eliminar la acción",
        variant: "destructive",
      });
    } finally {
      setDeleteModalOpen(false);
      setSelectedAccion(null);
      setSelectedAccionId(null);
    }
  }, [selectedAccion, toast]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteModalOpen(false);
    setSelectedAccion(null);
    setSelectedAccionId(null);
  }, []);

  const handleStatusChange = useCallback(
    async (accion: IAccion, newStatus: boolean) => {
      setUpdatingStates((prev) => ({ ...prev, [accion.id_modulo_accion]: true }));

      try {
        const updateData = {
          id_modulo_accion: accion.id_modulo_accion,
          activo: newStatus,
        };

        const response = await updateAccion(updateData);

        if (response.error) {
          toast({
            title: "Error",
            description: response.message,
            variant: "destructive",
          });
        } else {
          setAcciones((prev) =>
            prev.map((acc) =>
              acc.id_modulo_accion === accion.id_modulo_accion ? { ...acc, activo: newStatus } : acc
            )
          );
        }
      } catch {
        toast({
          title: "Error",
          description: "No se pudo actualizar el estado de la acción",
          variant: "destructive",
        });
      } finally {
        setUpdatingStates((prev) => ({ ...prev, [accion.id_modulo_accion]: false }));
      }
    },
    [toast]
  );

  const columns: ColumnDef<IAccion>[] = [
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
      accessorKey: "modulo.nombre",
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Módulo</span>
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
        const modulo = row.original.modulo;
        return (
          <div>
            {modulo?.nombre
              ? uppercaseFields
                ? modulo.nombre.toUpperCase()
                : modulo.nombre
              : "-"}
          </div>
        );
      },
    },
    {
      accessorKey: "nivel_criticidad",
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Nivel Criticidad</span>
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
        const nivel = row.getValue("nivel_criticidad") as string | undefined;
        return <div>{nivel ? (uppercaseFields ? nivel.toUpperCase() : nivel) : "-"}</div>;
      },
    },
    {
      accessorKey: "requiere_autorizacion",
      header: "Requiere Autorización",
      cell: ({ row }) => {
        const requiereAutorizacion = row.getValue("requiere_autorizacion") as boolean;
        return (
          <div className={requiereAutorizacion ? "text-amber-600 font-medium" : "text-stone-500"}>
            {uppercaseFields
              ? requiereAutorizacion
                ? "SÍ"
                : "NO"
              : requiereAutorizacion
                ? "Sí"
                : "No"}
          </div>
        );
      },
    },
    {
      accessorKey: "orden_visualizacion",
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Orden</span>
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
        const orden = row.getValue("orden_visualizacion") as number | undefined;
        return <div>{orden ?? "-"}</div>;
      },
    },
    {
      accessorKey: "activo",
      header: () => <div className="text-center">Estado</div>,
      cell: ({ row }) => {
        const accion = row.original;
        const isUpdating = updatingStates[accion.id_modulo_accion] || false;
        return (
          <div className="flex justify-center">
            <Switch
              disabled={isUpdating}
              checked={accion.activo}
              onCheckedChange={(checked) => handleStatusChange(accion, checked)}
            />
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => <div className="text-center">Acciones</div>,
      cell: ({ row }) => {
        const accion = row.original;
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
                <DropdownMenuItem onClick={() => handleEdit(accion.id_modulo_accion)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleDuplicate(accion)}>
                  <Copy className="mr-2 h-4 w-4" />
                  Duplicar
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => handleDeleteClick(accion)}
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

  if (!acciones || acciones.length === 0) {
    return (
      <Alert>
        <Zap className="h-4 w-4 mr-2" />
        <AlertTitle>Sin acciones</AlertTitle>
        <AlertDescription>No hay acciones disponibles para mostrar.</AlertDescription>
      </Alert>
    );
  }

  return (
    <motion.div className="space-y-6 p-6">
      <motion.div
        className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.08,
              delayChildren: 0.05,
            },
          },
        }}
      >
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
        >
          <div
            className={`p-6 rounded-xl border shadow-sm cursor-pointer transition-colors ${activeFilter === "all"
                ? "bg-blue-50 border-blue-500"
                : "bg-white border-stone-200"
              }`}
            onClick={() => setActiveFilter("all")}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-stone-500">Total Acciones</p>
                <p className="text-2xl font-bold text-stone-800">{totalAcciones}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Zap className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
        >
          <div
            className={`p-6 rounded-xl border shadow-sm cursor-pointer transition-colors ${activeFilter === "active"
                ? "bg-blue-50 border-blue-500"
                : "bg-white border-stone-200"
              }`}
            onClick={() => setActiveFilter("active")}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-stone-500">Acciones Activas</p>
                <p className="text-2xl font-bold text-stone-800">{accionesActivas}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
        >
          <div
            className={`p-6 rounded-xl border shadow-sm cursor-pointer transition-colors ${activeFilter === "inactive"
                ? "bg-blue-50 border-blue-500"
                : "bg-white border-stone-200"
              }`}
            onClick={() => setActiveFilter("inactive")}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-stone-500">Acciones Inactivas</p>
                <p className="text-2xl font-bold text-stone-800">{accionesInactivas}</p>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
        >
          <div
            className={`p-6 rounded-xl border shadow-sm cursor-pointer transition-colors ${activeFilter === "requiresAuth"
                ? "bg-blue-50 border-blue-500"
                : "bg-white border-stone-200"
              }`}
            onClick={() => setActiveFilter("requiresAuth")}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-stone-500">Requieren Autorización</p>
                <p className="text-2xl font-bold text-stone-800">{accionesConAutorizacion}</p>
              </div>
              <div className="bg-amber-100 p-3 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4 md:hidden"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.08,
              delayChildren: 0.05,
            },
          },
        }}
      >
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
          className={`bg-white p-2 rounded-xl border shadow-sm flex flex-col justify-center cursor-pointer transition-colors ${activeFilter === "all"
              ? "bg-blue-50 border-blue-500"
              : "bg-white border-stone-200"
            }`}
          onClick={() => setActiveFilter("all")}
        >
          <p className="text-xs font-medium text-stone-500 text-center">Total Acciones</p>
          <p className="text-lg font-bold text-stone-800 text-center">{totalAcciones}</p>
        </motion.div>
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
          className={`bg-white p-2 rounded-xl border shadow-sm flex flex-col justify-center cursor-pointer transition-colors ${activeFilter === "active"
              ? "bg-blue-50 border-blue-500"
              : "bg-white border-stone-200"
            }`}
          onClick={() => setActiveFilter("active")}
        >
          <p className="text-xs font-medium text-stone-500 text-center">Acciones Activas</p>
          <p className="text-lg font-bold text-stone-800 text-center">{accionesActivas}</p>
        </motion.div>
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
          className={`bg-white p-2 rounded-xl border shadow-sm flex flex-col justify-center cursor-pointer transition-colors ${activeFilter === "inactive"
              ? "bg-blue-50 border-blue-500"
              : "bg-white border-stone-200"
            }`}
          onClick={() => setActiveFilter("inactive")}
        >
          <p className="text-xs font-medium text-stone-500 text-center">Acciones Inactivas</p>
          <p className="text-lg font-bold text-stone-800 text-center">{accionesInactivas}</p>
        </motion.div>
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
          className={`bg-white p-2 rounded-xl border shadow-sm flex flex-col justify-center cursor-pointer transition-colors ${activeFilter === "requiresAuth"
              ? "bg-blue-50 border-blue-500"
              : "bg-white border-stone-200"
            }`}
          onClick={() => setActiveFilter("requiresAuth")}
        >
          <p className="text-xs font-medium text-stone-500 text-center">Requieren Autorización</p>
          <p className="text-lg font-bold text-stone-800 text-center">{accionesConAutorizacion}</p>
        </motion.div>
      </motion.div>

      <motion.div
        className="space-y-4"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.1,
              delayChildren: 0.35,
            },
          },
        }}
      >
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
          className="flex items-center justify-end"
        >
          <div className="relative w-72">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por código, nombre, módulo..."
              value={globalFilter}
              onChange={(e) => handleInputChange(e.target.value)}
              className="pl-8"
            />
          </div>
        </motion.div>

        <motion.div
          className="relative overflow-x-auto"
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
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
                    {activeFilter === "all" && !globalFilter && "No hay acciones disponibles para mostrar."}
                    {activeFilter === "all" && globalFilter && `No se encontraron resultados para "${globalFilter}"`}
                    {activeFilter === "active" && `No hay acciones activas${globalFilter ? ` para "${globalFilter}"` : "."}`}
                    {activeFilter === "inactive" && `No hay acciones inactivas${globalFilter ? ` para "${globalFilter}"` : "."}`}
                    {activeFilter === "requiresAuth" && `No hay acciones que requieran autorización${globalFilter ? ` para "${globalFilter}"` : "."}`}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </motion.div>

        <motion.div
          className="flex items-center justify-between"
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
        >
          <div className="text-sm text-muted-foreground">
            Página {table.getState().pagination.pageIndex + 1} de {table.getPageCount()}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      </motion.div>

      <DeleteAccionModal
        open={deleteModalOpen}
        accion={selectedAccion}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />

      <EditAccionModal
        open={editModalOpen}
        onOpenChange={(open) => {
          setEditModalOpen(open);
          if (!open) {
            setSelectedAccionId(null);
          }
        }}
        accionId={selectedAccionId}
      />

      <DuplicateAccionModal
        open={duplicateModalOpen}
        onOpenChange={(open) => {
          setDuplicateModalOpen(open);
          if (!open) {
            setSelectedAccion(null);
          }
        }}
        accion={selectedAccion}
      />
    </motion.div>
  );
};