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
  Shield,
  Key,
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
import { useSession } from "next-auth/react";

import { IRol } from "@/interfaces/rolInterfaces";
import { updateRol, deleteRol } from "@/actions/rolActions";
import { DeleteRoleModal } from "./DeleteRoleModal";
import { EditRoleModal } from "./EditRoleModal";
import { RolePermissionsModal } from "./RolePermissionsModal";
import { includesIgnoreAccents } from "@/lib/utils";

const multiColumnFilter: FilterFn<IRol> = (row, _, value) => {
  const searchValue = String(value || "");
  const codigo = String(row.original.codigo || "");
  const nombre = String(row.original.nombre || "");
  const categoria = String(row.original.categoria || "");
  const nivel = String(row.original.nivel || "");
  const departamento = String(row.original.departamento || "");

  return (
    includesIgnoreAccents(codigo, searchValue) ||
    includesIgnoreAccents(nombre, searchValue) ||
    includesIgnoreAccents(categoria, searchValue) ||
    includesIgnoreAccents(nivel, searchValue) ||
    includesIgnoreAccents(departamento, searchValue)
  );
};

interface RolesDataTableProps {
  data: IRol[];
  uppercaseFields?: boolean;
}

export const RolesDataTable = ({ data, uppercaseFields = false }: RolesDataTableProps) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">("all");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [permissionsModalOpen, setPermissionsModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<IRol | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [selectedRoleForPermissions, setSelectedRoleForPermissions] = useState<IRol | null>(null);
  const [updatingStates, setUpdatingStates] = useState<Record<string, boolean>>({});
  const [roles, setRoles] = useState<IRol[]>(data);


  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const inputValueRef = useRef("");

  const { toast } = useToast();
  const { data: session } = useSession();
  const activeRoleId = session?.user?.rol_activo?.id_rol ?? "";

  useEffect(() => {
    setRoles(data);
  }, [data]);

  const filteredData = useMemo(() => {
    return roles.filter((rol) => {
      if (activeFilter === "active") return rol.activo;
      if (activeFilter === "inactive") return !rol.activo;
      return true;
    });
  }, [roles, activeFilter]);

  const totalRoles = roles.length;
  const rolesActivos = roles.filter((rol) => rol.activo).length;
  const rolesInactivos = totalRoles - rolesActivos;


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

  const handleEdit = useCallback((roleId: number) => {
    setSelectedRoleId(roleId);
    setEditModalOpen(true);
  }, []);

  const handlePermissions = useCallback((role: IRol) => {
    setSelectedRoleForPermissions(role);
    setPermissionsModalOpen(true);
  }, []);

  const handleDeleteClick = useCallback((role: IRol) => {
    setSelectedRole(role);
    setDeleteModalOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!selectedRole) return;

    try {
      const response = await deleteRol(selectedRole.id_rol);

      if (response.error) {
        toast({
          title: "Error",
          description: response.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Rol eliminado",
          description: response.message,
        });
        setRoles((prev) => prev.filter((rol) => rol.id_rol !== selectedRole.id_rol));
      }
    } catch {
      toast({
        title: "Error",
        description: "No se pudo eliminar el rol",
        variant: "destructive",
      });
    } finally {
      setDeleteModalOpen(false);
      setSelectedRole(null);
    }
  }, [selectedRole, toast]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteModalOpen(false);
    setSelectedRole(null);
  }, []);

  const handleStatusChange = useCallback(
    async (role: IRol, newStatus: boolean) => {
      // Validar que no sea el rol activo del usuario actual
      if (role.id_rol === activeRoleId) {
        toast({
          title: "Acción no permitida",
          description: "No puedes desactivar tu rol activo",
          variant: "destructive",
        });
        return;
      }

      setUpdatingStates((prev) => ({ ...prev, [role.id_rol]: true }));

      try {
        const updateData = {
          id_rol: role.id_rol,
          activo: newStatus,
        };

        const response = await updateRol(updateData);

        if (response.error) {
          toast({
            title: "Error",
            description: response.message,
            variant: "destructive",
          });
        } else {
          setRoles((prev) =>
            prev.map((rol) =>
              rol.id_rol === role.id_rol ? { ...rol, activo: newStatus } : rol
            )
          );
        }
      } catch {
        toast({
          title: "Error",
          description: "No se pudo actualizar el estado del rol",
          variant: "destructive",
        });
      } finally {
        setUpdatingStates((prev) => ({ ...prev, [role.id_rol]: false }));
      }
    },
    [toast, activeRoleId]
  );

  const columns: ColumnDef<IRol>[] = [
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
      accessorKey: "categoria",
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Categoría</span>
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
        const categoria = row.getValue("categoria") as string | undefined;
        return <div>{categoria ? (uppercaseFields ? categoria.toUpperCase() : categoria) : "-"}</div>;
      },
    },
    {
      accessorKey: "nivel",
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Nivel</span>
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
        const nivel = row.getValue("nivel") as string | undefined;
        return <div>{nivel ? (uppercaseFields ? nivel.toUpperCase() : nivel) : "-"}</div>;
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
        return <div>{departamento ? (uppercaseFields ? departamento.toUpperCase() : departamento) : "-"}</div>;
      },
    },
    {
      accessorKey: "prioridad_orden",
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Prioridad</span>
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
        const prioridad = row.getValue("prioridad_orden") as number | undefined;
        return <div>{prioridad ?? "-"}</div>;
      },
    },
    {
      accessorKey: "activo",
      header: () => <div className="text-center">Estado</div>,
      cell: ({ row }) => {
        const role = row.original;
        const isUpdating = updatingStates[role.id_rol] || false;
        const isActiveRole = role.id_rol === activeRoleId;
        return (
          <div className="flex justify-center">
            <Switch
              disabled={isUpdating || isActiveRole}
              checked={row.original.activo}
              onCheckedChange={(checked) => handleStatusChange(row.original, checked)}
            />
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => <div className="text-center">Acciones</div>,
      cell: ({ row }) => {
        const role = row.original;
        return (
          <div className="flex justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0 sm:sticky md:sticky lg:sticky right-0 z-10 bg-white">
                  <span className="sr-only">Abrir menú</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => handleEdit(role.id_rol)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handlePermissions(role)}>
                  <Key className="mr-2 h-4 w-4" />
                  Permisos
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => handleDeleteClick(role)}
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

  if (!roles || roles.length === 0) {
    return (
      <Alert>
        <Shield className="h-4 w-4 mr-2" />
        <AlertTitle>Sin roles</AlertTitle>
        <AlertDescription>No hay roles disponibles para mostrar.</AlertDescription>
      </Alert>
    );
  }

  return (
    <motion.div className="space-y-6 p-6">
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
            className={`p-6 rounded-xl border shadow-sm cursor-pointer transition-colors ${
              activeFilter === "all" ? "bg-blue-50 border-blue-500" : "bg-white border-stone-200"
            }`}
            onClick={() => setActiveFilter("all")}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-stone-500">Total Roles</p>
                <p className="text-2xl font-bold text-stone-800">{totalRoles}</p>
              </div>
              <div className="bg-amber-100 p-3 rounded-lg">
                <Shield className="w-6 h-6 text-amber-700" />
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
            className={`p-6 rounded-xl border shadow-sm cursor-pointer transition-colors ${
              activeFilter === "active" ? "bg-blue-50 border-blue-500" : "bg-white border-stone-200"
            }`}
            onClick={() => setActiveFilter("active")}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-stone-500">Roles Activos</p>
                <p className="text-2xl font-bold text-stone-800">{rolesActivos}</p>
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
            className={`p-6 rounded-xl border shadow-sm cursor-pointer transition-colors ${
              activeFilter === "inactive" ? "bg-blue-50 border-blue-500" : "bg-white border-stone-200"
            }`}
            onClick={() => setActiveFilter("inactive")}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-stone-500">Roles Inactivos</p>
                <p className="text-2xl font-bold text-stone-800">{rolesInactivos}</p>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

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
          className={`bg-white p-2 rounded-xl border shadow-sm flex flex-col justify-center cursor-pointer transition-colors ${
            activeFilter === "all" ? "bg-blue-50 border-blue-500" : "bg-white border-stone-200"
          }`}
          onClick={() => setActiveFilter("all")}
        >
          <p className="text-xs font-medium text-stone-500 text-center">Total Roles</p>
          <p className="text-lg font-bold text-stone-800 text-center">{totalRoles}</p>
        </motion.div>
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
          className={`bg-white p-2 rounded-xl border shadow-sm flex flex-col justify-center cursor-pointer transition-colors ${
            activeFilter === "active" ? "bg-blue-50 border-blue-500" : "bg-white border-stone-200"
          }`}
          onClick={() => setActiveFilter("active")}
        >
          <p className="text-xs font-medium text-stone-500 text-center">Roles Activos</p>
          <p className="text-lg font-bold text-stone-800 text-center">{rolesActivos}</p>
        </motion.div>
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
          }}
          className={`bg-white p-2 rounded-xl border shadow-sm flex flex-col justify-center cursor-pointer transition-colors ${
            activeFilter === "inactive" ? "bg-blue-50 border-blue-500" : "bg-white border-stone-200"
          }`}
          onClick={() => setActiveFilter("inactive")}
        >
          <p className="text-xs font-medium text-stone-500 text-center">Roles Inactivos</p>
          <p className="text-lg font-bold text-stone-800 text-center">{rolesInactivos}</p>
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
              placeholder="Buscar por código, nombre, categoría..."
              value={globalFilter}
              onChange={(e) => handleInputChange(e.target.value)}
              className="pl-8"
            />
          </div>
        </motion.div>

        <motion.div
          className="overflow-x-auto"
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
                          ? "sm:sticky md:sticky lg:sticky right-16 w-16 text-center z-10 bg-white border-l border-gray-200"
                          : header.column.id === "actions"
                          ? "sm:sticky md:sticky lg:sticky right-0 w-12 text-center z-10 bg-white"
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
                            ? "sm:sticky md:sticky lg:sticky right-16 w-16 z-10 bg-white border-l border-gray-200"
                            : cell.column.id === "actions"
                            ? "sm:sticky md:sticky lg:sticky right-0 w-12 z-10 bg-white"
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
                    {activeFilter === "all" && !globalFilter && "No hay roles disponibles para mostrar."}
                    {activeFilter === "all" && globalFilter && `No se encontraron resultados para "${globalFilter}"`}
                    {activeFilter === "active" && `No hay roles activos${globalFilter ? ` para "${globalFilter}"` : "."}`}
                    {activeFilter === "inactive" && `No hay roles inactivos${globalFilter ? ` para "${globalFilter}"` : "."}`}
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

        <DeleteRoleModal
          open={deleteModalOpen}
          role={selectedRole}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />

        <EditRoleModal
          open={editModalOpen}
          onOpenChange={(open) => {
            setEditModalOpen(open);
            if (!open) {
              setSelectedRoleId(null);
            }
          }}
          roleId={selectedRoleId}
        />

        <RolePermissionsModal
          open={permissionsModalOpen}
          onOpenChange={(open) => {
            setPermissionsModalOpen(open);
            if (!open) {
              setSelectedRoleForPermissions(null);
            }
          }}
          role={selectedRoleForPermissions}
        />
      </motion.div>
    </motion.div>
  );
};