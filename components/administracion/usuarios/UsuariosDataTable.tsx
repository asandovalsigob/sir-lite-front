"use client";

import {
  useState,
  useMemo,
  useCallback,
  useEffect,
  // useRef 
} from "react";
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
  // Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Users,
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
// import { Input } from "@/components/ui/input";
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
import { useSession } from "next-auth/react";

import { IUsuarioWithCount } from "@/interfaces/usuarioInterfaces";
import { updateUsuario, deleteUsuario } from "@/actions/usuarioActions";
import { DeleteUsuarioModal } from "./DeleteUsuarioModal";
import { EditUsuarioModal } from "./EditUsuarioModal";
import { includesIgnoreAccents } from "@/lib/utils";

const multiColumnFilter: FilterFn<IUsuarioWithCount> = (row, _columnId, value) => {
  const searchValue = String(value || "");
  const numeroEmpleado = String(row.original.numero_empleado || "");
  const nombreUsuario = String(row.original.nombre_usuario || "");
  const nombre = String(row.original.nombre || "");
  const apellidoPaterno = String(row.original.apellido_paterno || "");
  const apellidoMaterno = String(row.original.apellido_materno || "");
  const email = String(row.original.email || "");
  const departamento = String(row.original.departamento || "");
  const puesto = String(row.original.puesto || "");

  return (
    includesIgnoreAccents(numeroEmpleado, searchValue) ||
    includesIgnoreAccents(nombreUsuario, searchValue) ||
    includesIgnoreAccents(nombre, searchValue) ||
    includesIgnoreAccents(apellidoPaterno, searchValue) ||
    includesIgnoreAccents(apellidoMaterno, searchValue) ||
    includesIgnoreAccents(email, searchValue) ||
    includesIgnoreAccents(departamento, searchValue) ||
    includesIgnoreAccents(puesto, searchValue)
  );
};

interface UsuariosDataTableProps {
  data: IUsuarioWithCount[];
  uppercaseFields?: boolean;
  onDataChange?: () => void;
  onPageChange?: (page: number) => void;
  currentPage?: number;
  totalItems?: number;
  pageSize?: number;
  isLoading?: boolean;
}

export const UsuariosDataTable = ({
  data,
  uppercaseFields = false,
  onDataChange,
  onPageChange,
  currentPage = 1,
  totalItems = 0,
  pageSize = 10,
  isLoading = false
}: UsuariosDataTableProps) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">("all");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedUsuario, setSelectedUsuario] = useState<IUsuarioWithCount | null>(null);
  const [selectedUsuarioId, setSelectedUsuarioId] = useState<number | null>(null);
  const [updatingStates, setUpdatingStates] = useState<Record<number, boolean>>({});
  const [usuarios, setUsuarios] = useState<IUsuarioWithCount[]>(data);


  // const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  // const inputValueRef = useRef("");

  const { toast } = useToast();
  const { data: session } = useSession();
  const currentUserId = session?.user?.user_data?.id_usuario ?? "";

  useEffect(() => {
    setUsuarios(data);
  }, [data]);

  const filteredData = useMemo(() => {
    return usuarios.filter((usuario) => {
      if (activeFilter === "active") return usuario.activo;
      if (activeFilter === "inactive") return !usuario.activo;
      return true;
    });
  }, [usuarios, activeFilter]);

  const totalUsuarios = usuarios.length;
  const usuariosActivos = usuarios.filter((usuario) => usuario.activo).length;
  const usuariosInactivos = totalUsuarios - usuariosActivos;


  // const handleSearch = useCallback((value: string) => {

  //   inputValueRef.current = value;


  //   if (searchTimeoutRef.current) {
  //     clearTimeout(searchTimeoutRef.current);
  //   }


  //   searchTimeoutRef.current = setTimeout(() => {
  //     setGlobalFilter(value);
  //   }, 150);
  // }, []);


  // const handleInputChange = useCallback((value: string) => {
  //   setGlobalFilter(value); 
  //   handleSearch(value); 
  // }, [handleSearch]);


  // useEffect(() => {
  //   return () => {
  //     if (searchTimeoutRef.current) {
  //       clearTimeout(searchTimeoutRef.current);
  //     }
  //   };
  // }, []);

  const handleEdit = useCallback((usuarioId: number) => {
    setSelectedUsuarioId(usuarioId);
    setEditModalOpen(true);
  }, []);

  const handleDeleteClick = useCallback((usuario: IUsuarioWithCount) => {
    setSelectedUsuario(usuario);
    setDeleteModalOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!selectedUsuario) return;

    try {
      const response = await deleteUsuario(selectedUsuario.id_usuario);

      if (response.error) {
        toast({
          title: "Error",
          description: response.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Usuario eliminado",
          description: response.message,
        });
        setUsuarios((prev) => prev.filter((u) => u.id_usuario !== selectedUsuario.id_usuario));
        onDataChange?.();
      }
    } catch {
      toast({
        title: "Error",
        description: "No se pudo eliminar el usuario",
        variant: "destructive",
      });
    } finally {
      setDeleteModalOpen(false);
      setSelectedUsuario(null);
    }
  }, [selectedUsuario, toast, onDataChange]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteModalOpen(false);
    setSelectedUsuario(null);
  }, []);

  const handleStatusChange = useCallback(
    async (usuario: IUsuarioWithCount, newStatus: boolean) => {
      setUpdatingStates((prev) => ({ ...prev, [usuario.id_usuario]: true }));

      try {
        const response = await updateUsuario(usuario.id_usuario, {
          activo: newStatus,
        });

        if (response.error) {
          toast({
            title: "Error",
            description: response.message,
            variant: "destructive",
          });
        } else {
          setUsuarios((prev) =>
            prev.map((u) =>
              u.id_usuario === usuario.id_usuario ? { ...u, activo: newStatus } : u
            )
          );
          onDataChange?.();
        }
      } catch {
        toast({
          title: "Error",
          description: "No se pudo actualizar el estado del usuario",
          variant: "destructive",
        });
      } finally {
        setUpdatingStates((prev) => ({ ...prev, [usuario.id_usuario]: false }));
      }
    },
    [toast, onDataChange]
  );

  const columns: ColumnDef<IUsuarioWithCount>[] = [
    {
      accessorKey: "numero_empleado",
      header: ({ column }) => (
        <div className="flex items-center">
          <span>N° Empleado</span>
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
        const numeroEmpleado = row.getValue("numero_empleado") as string | undefined;
        return (
          <div className="font-medium">
            {numeroEmpleado
              ? uppercaseFields
                ? numeroEmpleado.toUpperCase()
                : numeroEmpleado
              : "-"}
          </div>
        );
      },
    },
    {
      accessorKey: "nombre_usuario",
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Usuario</span>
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
        const nombreUsuario = row.getValue("nombre_usuario") as string | undefined;
        return (
          <div>
            {nombreUsuario ? (uppercaseFields ? nombreUsuario.toUpperCase() : nombreUsuario) : "-"}
          </div>
        );
      },
    },
    {
      id: "nombre_completo",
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
        const usuario = row.original;
        const nombreCompleto = `${usuario.nombre || ""} ${usuario.apellido_paterno || ""} ${usuario.apellido_materno || ""
          }`.trim();
        return (
          <div>
            {nombreCompleto
              ? uppercaseFields
                ? nombreCompleto.toUpperCase()
                : nombreCompleto
              : "-"}
          </div>
        );
      },
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => {
        const email = row.getValue("email") as string | undefined;
        return <div>{email ? (uppercaseFields ? email.toUpperCase() : email) : "-"}</div>;
      },
    },
    {
      accessorKey: "departamento",
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Departamento</span>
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
        const departamento = row.getValue("departamento") as string | undefined;
        return (
          <div>{departamento ? (uppercaseFields ? departamento.toUpperCase() : departamento) : "-"}</div>
        );
      },
    },
    {
      accessorKey: "puesto",
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Puesto</span>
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
        const puesto = row.getValue("puesto") as string | undefined;
        return <div>{puesto ? (uppercaseFields ? puesto.toUpperCase() : puesto) : "-"}</div>;
      },
    },
    {
      accessorKey: "activo",
      header: () => <div className="text-center">Estado</div>,
      cell: ({ row }) => {
        const usuario = row.original;
        const isUpdating = updatingStates[usuario.id_usuario] || false;
        const isCurrentUser = usuario.id_usuario === currentUserId;
        return (
          <div className="flex justify-center">
            <Switch
              disabled={isUpdating || isCurrentUser}
              checked={usuario.activo}
              onCheckedChange={(checked) => handleStatusChange(usuario, checked)}
            />
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => <div className="text-center">Acciones</div>,
      cell: ({ row }) => {
        const usuario = row.original;
        const isCurrentUser = usuario.id_usuario === currentUserId;
        if (isCurrentUser) {
          return <span className="text-muted-foreground text-sm">No disponible</span>;
        }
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
                <DropdownMenuItem onClick={() => handleEdit(usuario.id_usuario)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => handleDeleteClick(usuario)}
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

  if (!usuarios || usuarios.length === 0) {
    return (
      <Alert>
        <Users className="h-4 w-4 mr-2" />
        <AlertTitle>Sin usuarios</AlertTitle>
        <AlertDescription>No hay usuarios disponibles para mostrar.</AlertDescription>
      </Alert>
    );
  }

  return (
    <motion.div className="space-y-6 p-6">
      {/* Desktop Cards */}
      <motion.div
        className="hidden md:grid md:grid-cols-3 gap-6 mb-8"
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
            className={`p-6 rounded-xl border shadow-sm cursor-pointer transition-colors ${activeFilter === "all" ? "bg-blue-50 border-blue-500" : "bg-white border-stone-200"
              }`}
            onClick={() => setActiveFilter("all")}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-stone-500">Total Usuarios</p>
                <p className="text-2xl font-bold text-stone-800">{totalUsuarios}</p>
              </div>
              <div className="bg-amber-100 p-3 rounded-lg">
                <Users className="w-6 h-6 text-amber-700" />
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
            className={`p-6 rounded-xl border shadow-sm cursor-pointer transition-colors ${activeFilter === "active" ? "bg-blue-50 border-blue-500" : "bg-white border-stone-200"
              }`}
            onClick={() => setActiveFilter("active")}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-stone-500">Usuarios Activos</p>
                <p className="text-2xl font-bold text-stone-800">{usuariosActivos}</p>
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
            className={`p-6 rounded-xl border shadow-sm cursor-pointer transition-colors ${activeFilter === "inactive" ? "bg-blue-50 border-blue-500" : "bg-white border-stone-200"
              }`}
            onClick={() => setActiveFilter("inactive")}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-stone-500">Usuarios Inactivos</p>
                <p className="text-2xl font-bold text-stone-800">{usuariosInactivos}</p>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Mobile Cards */}
      <motion.div
        className="grid grid-cols-3 gap-2 mb-4 md:hidden"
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
          className={`bg-white p-2 rounded-xl border shadow-sm flex flex-col justify-center cursor-pointer transition-colors ${activeFilter === "all" ? "bg-blue-50 border-blue-500" : "bg-white border-stone-200"
            }`}
          onClick={() => setActiveFilter("all")}
        >
          <p className="text-xs font-medium text-stone-500 text-center">Total Usuarios</p>
          <p className="text-lg font-bold text-stone-800 text-center">{totalUsuarios}</p>
        </motion.div>
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
          className={`bg-white p-2 rounded-xl border shadow-sm flex flex-col justify-center cursor-pointer transition-colors ${activeFilter === "active" ? "bg-blue-50 border-blue-500" : "bg-white border-stone-200"
            }`}
          onClick={() => setActiveFilter("active")}
        >
          <p className="text-xs font-medium text-stone-500 text-center">Usuarios Activos</p>
          <p className="text-lg font-bold text-stone-800 text-center">{usuariosActivos}</p>
        </motion.div>
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
          className={`bg-white p-2 rounded-xl border shadow-sm flex flex-col justify-center cursor-pointer transition-colors ${activeFilter === "inactive" ? "bg-blue-50 border-blue-500" : "bg-white border-stone-200"
            }`}
          onClick={() => setActiveFilter("inactive")}
        >
          <p className="text-xs font-medium text-stone-500 text-center">Usuarios Inactivos</p>
          <p className="text-lg font-bold text-stone-800 text-center">{usuariosInactivos}</p>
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
                          ? "sm:sticky md:sticky lg:sticky right-20 min-w-20 text-center z-20 bg-white border-l border-gray-200"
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
                            ? "sm:sticky md:sticky lg:sticky right-20 min-w-20 z-20 bg-white border-l border-gray-200"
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
                    {activeFilter === "all" && !globalFilter && "No hay usuarios disponibles para mostrar."}
                    {activeFilter === "all" && globalFilter && `No se encontraron resultados para "${globalFilter}"`}
                    {activeFilter === "active" && `No hay usuarios activos${globalFilter ? ` para "${globalFilter}"` : "."}`}
                    {activeFilter === "inactive" && `No hay usuarios inactivos${globalFilter ? ` para "${globalFilter}"` : "."}`}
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
            {onPageChange ? (
              <>
                Mostrando {((currentPage - 1) * pageSize) + 1} - {Math.min(currentPage * pageSize, totalItems)} de {totalItems} usuarios
              </>
            ) : (
              <>
                Página {table.getState().pagination.pageIndex + 1} de {table.getPageCount()}
              </>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {onPageChange ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange(currentPage - 1)}
                  disabled={currentPage === 1 || isLoading}
                >
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  Anterior
                </Button>
                <div className="text-sm text-muted-foreground">
                  Página {currentPage} de {Math.ceil(totalItems / pageSize)}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange(currentPage + 1)}
                  disabled={currentPage >= Math.ceil(totalItems / pageSize) || isLoading}
                >
                  Siguiente
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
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
              </>
            )}
          </div>
        </motion.div>

        <DeleteUsuarioModal
          open={deleteModalOpen}
          usuario={selectedUsuario}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />

        <EditUsuarioModal
          open={editModalOpen}
          onOpenChange={(open) => {
            setEditModalOpen(open);
            if (!open) {
              setSelectedUsuarioId(null);
            }
          }}
          usuarioId={selectedUsuarioId}
          onSuccess={onDataChange}
        />
      </motion.div>
    </motion.div>
  );
};