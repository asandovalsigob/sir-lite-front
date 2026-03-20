'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  FilterFn,
} from '@tanstack/react-table';
import { useMutation } from '@tanstack/react-query';
import {
  ArrowUpDown,
  ArrowUpIcon,
  ArrowDownIcon,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { IModulo } from '@/interfaces/moduloInterfaces';
import { updateModulo } from '@/actions/moduloActions';
import { EditModuloModal } from './EditModuloModal';
import { includesIgnoreAccents } from '@/lib/utils';

const multiColumnFilter: FilterFn<IModulo> = (row, _columnId, value) => {
  const searchValue = String(value || "");
  const codigo = String(row.original.codigo || "");
  const nombre = String(row.original.nombre || "");
  const descripcion = String(row.original.descripcion || "");

  return (
    includesIgnoreAccents(codigo, searchValue) ||
    includesIgnoreAccents(nombre, searchValue) ||
    includesIgnoreAccents(descripcion, searchValue)
  );
};

interface ModulosDataTableProps {
  data: IModulo[];
}

export const ModulosDataTable = ({ data }: ModulosDataTableProps) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedModuloId, setSelectedModuloId] = useState<number | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const router = useRouter();
  const { toast } = useToast();

  const handleEdit = (moduloId: number) => {
    setSelectedModuloId(moduloId);
    setEditModalOpen(true);
  };

  const updateStatusMutation = useMutation({
    mutationFn: async ({ moduloId, newStatus, nombre }: { moduloId: number; newStatus: boolean; nombre: string }) => {
      setUpdatingId(moduloId);
      const response = await updateModulo(moduloId, { activo: newStatus });
      if (response.error) {
        throw new Error(response.message);
      }
      return { ...response, nombre, newStatus };
    },
    onSuccess: (result) => {
      toast({
        title: 'Estado actualizado',
        description: `El módulo ${result.nombre} se ${result.newStatus ? 'activó' : 'desactivó'} correctamente`,
      });
      setUpdatingId(null);
      router.refresh();
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'No se pudo actualizar el estado del módulo',
        variant: 'destructive',
      });
      setUpdatingId(null);
    },
  });

  const columns: ColumnDef<IModulo>[] = [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Seleccionar todos"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Seleccionar fila"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'codigo',
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Código</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            {column.getIsSorted() === 'desc' ? (
              <ArrowDownIcon className="h-4 w-4" />
            ) : column.getIsSorted() === 'asc' ? (
              <ArrowUpIcon className="h-4 w-4" />
            ) : (
              <ArrowUpDown className="h-4 w-4 opacity-50" />
            )}
          </Button>
        </div>
      ),
      cell: ({ row }) => (
        <div className="font-mono text-sm">{row.getValue('codigo')}</div>
      ),
    },
    {
      accessorKey: 'nombre',
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Nombre</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            {column.getIsSorted() === 'desc' ? (
              <ArrowDownIcon className="h-4 w-4" />
            ) : column.getIsSorted() === 'asc' ? (
              <ArrowUpIcon className="h-4 w-4" />
            ) : (
              <ArrowUpDown className="h-4 w-4 opacity-50" />
            )}
          </Button>
        </div>
      ),
      cell: ({ row }) => <div className="font-medium">{row.getValue('nombre')}</div>,
    },
    {
      accessorKey: 'categoria',
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Categoría</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            {column.getIsSorted() === 'desc' ? (
              <ArrowDownIcon className="h-4 w-4" />
            ) : column.getIsSorted() === 'asc' ? (
              <ArrowUpIcon className="h-4 w-4" />
            ) : (
              <ArrowUpDown className="h-4 w-4 opacity-50" />
            )}
          </Button>
        </div>
      ),
      cell: ({ row }) => (
        <Badge variant="secondary">{row.getValue('categoria')}</Badge>
      ),
    },
    {
      accessorKey: 'orden_visualizacion',
      header: ({ column }) => (
        <div className="flex items-center">
          <span>Orden</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            {column.getIsSorted() === 'desc' ? (
              <ArrowDownIcon className="h-4 w-4" />
            ) : column.getIsSorted() === 'asc' ? (
              <ArrowUpIcon className="h-4 w-4" />
            ) : (
              <ArrowUpDown className="h-4 w-4 opacity-50" />
            )}
          </Button>
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-center">{row.getValue('orden_visualizacion')}</div>
      ),
    },
    {
      accessorKey: '_count.acciones',
      header: 'Acciones',
      cell: ({ row }) => {
        const count = row.original._count?.modulo_acciones || 0;
        return (
          <Badge variant="outline" className="text-center">
            {count}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'activo',
      header: 'Estado',
      cell: ({ row }) => {
        const modulo = row.original;
        const isUpdating = updatingId === modulo.id_modulo;

        return (
          <Button
            variant="ghost"
            size="sm"
            disabled={isUpdating}
            onClick={() => updateStatusMutation.mutate({
              moduloId: modulo.id_modulo,
              newStatus: !modulo.activo,
              nombre: modulo.nombre
            })}
            className={`flex items-center gap-2 ${modulo.activo
                ? 'text-green-600 hover:text-green-700'
                : 'text-red-600 hover:text-red-700'
              }`}
          >
            {modulo.activo ? (
              <>
                <Eye className="h-4 w-4" />
                Activo
              </>
            ) : (
              <>
                <EyeOff className="h-4 w-4" />
                Inactivo
              </>
            )}
          </Button>
        );
      },
    },
    {
      id: 'actions',
      header: 'Acciones',
      enableHiding: false,
      cell: ({ row }) => {
        const modulo = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Abrir menú</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleEdit(modulo.id_modulo)}>
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem className="text-red-600">
                <Trash2 className="mr-2 h-4 w-4" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: multiColumnFilter,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter,
    },
  });

  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Buscar módulos..."
          value={globalFilter}
          onChange={(event) => setGlobalFilter(event.target.value)}
          className="max-w-sm"
        />
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No se encontraron resultados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} de{' '}
          {table.getFilteredRowModel().rows.length} fila(s) seleccionada(s).
        </div>
        <div className="space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Siguiente
          </Button>
        </div>
      </div>

      <EditModuloModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        moduloId={selectedModuloId}
      />
    </div>
  );
};