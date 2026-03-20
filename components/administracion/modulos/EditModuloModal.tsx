'use client';

import { getModuloById, updateModulo } from '@/actions/moduloActions';
import { ModalLoader } from '@/components/shared/Loaders';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { IUpdateModulo } from '@/interfaces/moduloInterfaces';
import { UpdateModuloFormData, updateModuloSchema } from '@/schemas/moduloSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useToast } from '@/components/ui/use-toast';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import IconSelector from '@/components/shared/IconSelector';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

interface EditModuloModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  moduloId: number | null;
}

export const EditModuloModal = ({ open, onOpenChange, moduloId }: EditModuloModalProps) => {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<UpdateModuloFormData>({
    resolver: zodResolver(updateModuloSchema),
    defaultValues: {
      nombre: '',
      descripcion: '',
      icono: '',
      categoria: '',
      subcategoria: '',
      orden_visualizacion: 1,
      activo: true,
    },
  });

  const { data: moduloData, isLoading } = useQuery({
    queryKey: ['modulo', moduloId],
    queryFn: async () => {
      if (!moduloId) throw new Error('ID de módulo no válido');
      const response = await getModuloById(moduloId);
      if (response.error || !response.data) {
        throw new Error(response.message);
      }
      return response.data;
    },
    enabled: open && moduloId !== null,
  });

  useEffect(() => {
    if (moduloData) {
      console.log('📋 Datos del módulo cargados:', {
        nombre: moduloData.nombre,
        categoria: moduloData.categoria,
        subcategoria: moduloData.subcategoria,
        icono: moduloData.icono,
      });
      
      // Forzar actualización del formulario con un pequeño delay para asegurar que los valores se propaguen
      const timer = setTimeout(() => {
        form.reset({
          nombre: moduloData.nombre || '',
          descripcion: moduloData.descripcion || '',
          icono: moduloData.icono || '',
          categoria: moduloData.categoria || '',
          subcategoria: moduloData.subcategoria || '',
          orden_visualizacion: moduloData.orden_visualizacion || 1,
          activo: moduloData.activo !== undefined ? moduloData.activo : true,
        });
      }, 50);

      return () => clearTimeout(timer);
    }
  }, [moduloData, form]);

  const updateMutation = useMutation({
    mutationFn: async (data: UpdateModuloFormData) => {
      if (!moduloId) throw new Error('ID de módulo no válido');

      // Solo enviar los campos que han cambiado y están permitidos en el PATCH
      const updateData: IUpdateModulo = {};

      if (data.nombre && data.nombre !== moduloData?.nombre) {
        updateData.nombre = data.nombre;
      }
      if (data.descripcion && data.descripcion !== moduloData?.descripcion) {
        updateData.descripcion = data.descripcion;
      }
      if (data.icono !== undefined && data.icono !== moduloData?.icono) {
        updateData.icono = data.icono || null;
      }
      if (data.categoria !== undefined && data.categoria !== moduloData?.categoria) {
        updateData.categoria = data.categoria;
      }
      if (data.subcategoria !== undefined && data.subcategoria !== moduloData?.subcategoria) {
        updateData.subcategoria = data.subcategoria || null;
      }
      if (data.orden_visualizacion !== undefined && data.orden_visualizacion !== moduloData?.orden_visualizacion) {
        updateData.orden_visualizacion = data.orden_visualizacion;
      }
      if (data.activo !== undefined && data.activo !== moduloData?.activo) {
        updateData.activo = data.activo;
      }

      // Si no hay cambios, mostrar mensaje
      if (Object.keys(updateData).length === 0) {
        throw new Error('No se detectaron cambios para actualizar');
      }

      const response = await updateModulo(moduloId, updateData);

      if (response.error) {
        throw new Error(response.message);
      }

      return response;
    },
    onSuccess: (result) => {
      toast({
        title: 'Módulo actualizado',
        description: result.message,
      });
      onOpenChange(false);
      // Hacer fetch para refrescar los módulos con la información actualizada
      setTimeout(() => {
        router.refresh();
      }, 500);
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'No se pudo actualizar el módulo',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: UpdateModuloFormData) => {
    updateMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl">
          <DialogTitle className="sr-only">Cargando módulo</DialogTitle>
          <ModalLoader />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <div>
              <DialogTitle className="flex items-center gap-2">
                <Edit className="h-5 w-5" />
                Editar Módulo
              </DialogTitle>
              <DialogDescription>
                Edita los campos del módulo según sea necesario.
              </DialogDescription>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={updateMutation.isPending}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={updateMutation.isPending}
                variant="save"
                form="edit-modulo-form"
              >
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Actualizando...
                  </>
                ) : (
                  "Actualizar"
                )}
              </Button>
            </div>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form id="edit-modulo-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="nombre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="orden_visualizacion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Orden de Visualización</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="descripcion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Textarea
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="icono"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ícono</FormLabel>
                    <FormControl>
                      <IconSelector
                        value={field.value || ''}
                        onValueChange={field.onChange}
                        placeholder="Seleccionar icono"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="categoria"
                render={({ field }) => {
                  const categoriasBase = [
                    "Recaudación",
                    "Contribuyente",
                    "Trámites",
                    "Ley de Ingresos",
                    "Infracciones",
                    "Administración",
                  ];
                  
                  // Usar el valor del campo, si no está disponible, usar del moduloData
                  const valorActual = field.value || moduloData?.categoria || '';
                  
                  // Agregar la categoría actual si no está en la lista base
                  const categorias = valorActual && !categoriasBase.includes(valorActual)
                    ? [...categoriasBase, valorActual]
                    : categoriasBase;

                  return (
                    <FormItem>
                      <FormLabel>Categoría</FormLabel>
                      <Select value={valorActual} onValueChange={(value) => {
                        field.onChange(value);
                      }}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar categoría" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categorias.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {cat}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />

              <FormField
                control={form.control}
                name="subcategoria"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subcategoría</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Subcategoría (opcional)"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="activo"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Estado Activo</FormLabel>
                    <div className="text-sm text-muted-foreground">
                      Indica si el módulo está activo en el sistema
                    </div>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
