'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Package, Plus } from 'lucide-react';
import { ButtonLoader } from '@/components/shared/Loaders';
import { zodResolver } from '@hookform/resolvers/zod';
import { ModuloFormData, moduloSchema } from '@/schemas/moduloSchema';
import { createModulo } from '@/actions/moduloActions';
import { createAccion } from '@/actions/accionActions';
import { useToast } from '@/components/ui/use-toast';
import { useMutation } from '@tanstack/react-query';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import IconSelector from '@/components/shared/IconSelector';

interface CreateModuloModalProps {
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  initialPath?: string;
  triggerButton?: React.ReactNode;
}

export const CreateModuloModal = ({
  isOpen,
  onOpenChange,
  initialPath,
  triggerButton
}: CreateModuloModalProps) => {
  const router = useRouter();
  const { toast } = useToast();

  // Función para generar el código desde el path
  const generateCodeFromPath = (path: string): string => {
    if (!path) return '';
    // Obtener la última parte del path después del último "/"
    const pathParts = path.split('/').filter(part => part.length > 0);
    // Para rutas de 3 niveles, usar el tercero; para 2 niveles, usar el segundo
    const targetPart = pathParts.length >= 3 ? pathParts[2] : (pathParts.length === 2 ? pathParts[1] : pathParts[0]);
    return targetPart ? targetPart.toUpperCase() : '';
  };

  // Función para generar el nombre desde el path
  const generateNameFromPath = (path: string): string => {
    if (!path) return '';
    const pathParts = path.split('/').filter(part => part.length > 0);
    // Para rutas de 3 niveles, usar el tercero; para 2 niveles, usar el segundo
    const targetPart = pathParts.length >= 3 ? pathParts[2] : (pathParts.length === 2 ? pathParts[1] : pathParts[0]);
    if (!targetPart) return '';
    
    // Convertir kebab-case a Title Case
    return targetPart
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  // Función para generar la subcategoría desde el path
  const generateSubcategoryFromPath = (path: string): string => {
    if (!path) return '';
    const pathParts = path.split('/').filter(part => part.length > 0 && !part.startsWith('['));
    
    // Solo devolver subcategoría si hay 3+ niveles
    if (pathParts.length >= 3) {
      return pathParts[1]
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
    }
    
    return '';
  };

  // Función para capitalizar la primera letra de una cadena
  const capitalize = (str: string): string => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  // Función para remover acentos de una cadena
  const removeAccents = (str: string): string => {
    if (!str) return '';
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  };

  // Función para generar la descripción desde el path
  const generateDescriptionFromPath = (path: string): string => {
    if (!path) return '';
    const pathParts = path.split('/').filter(part => part.length > 0 && !part.startsWith('['));

    if (pathParts.length === 0) return '';

    // Para rutas de 3 niveles: primera = categoría, segunda = subcategoría, tercera = módulo
    if (pathParts.length >= 3) {
      const subcategoria = pathParts[1];
      const modulo = pathParts[2]
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
      return `Módulo de ${modulo} en ${subcategoria}`;
    }

    // Para rutas de 2 niveles
    const modulo = pathParts[0];
    const partes = [modulo];

    if (pathParts.length > 1) {
      partes.push(pathParts[1]);
    }

    return `Módulo de ${partes.join(', ')}`;
  };

  // Función para generar la categoría desde el path
  const generateCategoryFromPath = (path: string): string => {
    if (!path) return '';
    const pathParts = path.split('/').filter(part => part.length > 0 && !part.startsWith('['));
    
    if (pathParts.length === 0) return '';
    
    const firstPart = pathParts[0].toLowerCase();
    
    // Mapear partes de la ruta a categorías
    const categoryMap: Record<string, string> = {
      'recaudacion': 'Recaudación',
      'contribuyente': 'Contribuyente',
      'tramites': 'Trámites',
      'ley-de-ingresos': 'Ley de Ingresos',
      'infracciones': 'Infracciones',
      'administracion': 'Administración',
    };
    
    return categoryMap[firstPart] || '';
  };

  const form = useForm<ModuloFormData>({
    resolver: zodResolver(moduloSchema),
    defaultValues: {
      codigo: initialPath ? generateCodeFromPath(initialPath) : '',
      nombre: initialPath ? generateNameFromPath(initialPath) : '',
      descripcion: initialPath ? generateDescriptionFromPath(initialPath) : '',
      icono: '',
      categoria: '',
      subcategoria: initialPath ? generateSubcategoryFromPath(initialPath) : '',
      orden_visualizacion: 1,
      activo: true,
      path: initialPath ? removeAccents(initialPath) : '',
    },
  });

  // Efecto para actualizar la descripción cuando cambia el path
  useEffect(() => {
    const pathValue = form.getValues('path');
    if (pathValue) {
      form.setValue('descripcion', generateDescriptionFromPath(pathValue));
      form.setValue('categoria', generateCategoryFromPath(pathValue));
      form.setValue('subcategoria', generateSubcategoryFromPath(pathValue));
    }
  }, [form]);

  const createMutation = useMutation({
    mutationFn: async (data: ModuloFormData) => {
      const moduloData = {
        codigo: data.codigo,
        nombre: capitalize(data.nombre),
        descripcion: data.descripcion,
        icono: data.icono || null,
        categoria: capitalize(data.categoria),
        subcategoria: data.subcategoria || null,
        orden_visualizacion: data.orden_visualizacion,
        activo: data.activo,
        path: removeAccents(data.path || ''),
      };

      const response = await createModulo(moduloData);

      if (response.error) {
        throw new Error(response.message);
      }

      if (response.message === 'Ya existe un módulo con este código') {
        throw new Error(response.message);
      }

      // ✅ Módulo creado exitosamente
      // 🔄 Crear 5 acciones predefinidas si el módulo se creó exitosamente
      if (response.data) {
        const moduloCreado = response.data;

        // Extraer módulo y sección del path
        const pathParts = moduloCreado.path?.split('/').filter(Boolean) || [];
        const modulo = pathParts[0] || '';
        const seccion = pathParts[1] || '';

        // Definir los 5 permisos y sus descripciones
        const permisos = [
          {
            tipo: 'access',
            descripcionTemplate: 'Permite el acceso al modulo'
          },
          {
            tipo: 'create',
            descripcionTemplate: 'Permite la creacion en el modulo'
          },
          {
            tipo: 'read',
            descripcionTemplate: 'Permite la lectura en el modulo'
          },
          {
            tipo: 'update',
            descripcionTemplate: 'Permite la actualizacion en el modulo'
          },
          {
            tipo: 'delete',
            descripcionTemplate: 'Permite la eliminacion en el modulo'
          }
        ];

        let accionesCreadas = 0;
        let accionesFallidas = 0;

        // Crear cada una de las 5 acciones
        for (const permiso of permisos) {
          const accionData = {
            id_modulo: moduloCreado.id_modulo,
            codigo: `${modulo.toUpperCase()}.${seccion.toUpperCase()}.${permiso.tipo.toUpperCase()}`,
            nombre: capitalize(moduloCreado.nombre),
            descripcion: capitalize(`${permiso.descripcionTemplate} ${modulo}, seccion de ${seccion}`),
            requiere_autorizacion: false,
            nivel_criticidad: 'BAJO',
            orden_visualizacion: moduloCreado.orden_visualizacion,
            activo: true
          };

          const accionResponse = await createAccion(accionData);
          if (!accionResponse.error) {
            accionesCreadas++;
          } else {
            accionesFallidas++;
          }
        }

        return {
          response,
          accionesCreadas,
          accionesFallidas
        };
      }

      return { response, accionesCreadas: 0, accionesFallidas: 0 };
    },
    onSuccess: (result) => {
      toast({
        title: 'Módulo creado',
        description: result.response.message,
      });

      // Mostrar resultado final de acciones
      if (result.accionesCreadas > 0) {
        if (result.accionesFallidas === 0) {
          toast({
            title: 'Acciones creadas',
            description: `5 acciones predefinidas creadas exitosamente`,
          });
        } else {
          toast({
            title: 'Advertencia',
            description: `Se crearon ${result.accionesCreadas} acciones, pero ${result.accionesFallidas} fallaron`,
            variant: 'destructive',
          });
        }
      } else if (result.accionesFallidas > 0) {
        toast({
          title: 'Error',
          description: `No se pudieron crear las acciones predefinidas`,
          variant: 'destructive',
        });
      }

      form.reset();
      if (onOpenChange) {
        onOpenChange(false);
      }
      router.refresh();
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'No se pudo crear el módulo',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: ModuloFormData) => {
    createMutation.mutate(data);
  };

  return (
    <Dialog {...(isOpen !== undefined && { open: isOpen })} {...(onOpenChange && { onOpenChange })}>
      <DialogTrigger asChild>
        {triggerButton || (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Crear Módulo
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            {initialPath ? `Crear Módulo para ${initialPath}` : 'Crear Nuevo Módulo'}
          </DialogTitle>
          <DialogDescription>
            {initialPath
              ? `Complete la información para crear un módulo asociado a la ruta ${initialPath}`
              : 'Complete la información para crear un nuevo módulo en el sistema'
            }
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="codigo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Código</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ingrese el código"
                        {...field}
                        className={"uppercase"}
                      />
                    </FormControl>
                    {initialPath && (
                      <p className="text-xs text-muted-foreground">
                        Generado automáticamente desde la ruta
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nombre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ingrese el nombre"
                        {...field}
                        className={initialPath ? "bg-gray-50" : ""}
                      />
                    </FormControl>
                    {initialPath && (
                      <p className="text-xs text-muted-foreground">
                        Generado automáticamente desde la ruta
                      </p>
                    )}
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
                      placeholder="Descripción del módulo"
                      className={`resize-none ${initialPath ? "bg-gray-50" : ""}`}
                      readOnly={!!initialPath}
                      {...field}
                    />
                  </FormControl>
                  {initialPath && (
                    <p className="text-xs text-muted-foreground">
                      Generada automáticamente desde la ruta
                    </p>
                  )}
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
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Categoría</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar categoría" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Recaudación">Recaudación</SelectItem>
                        <SelectItem value="Contribuyente">Contribuyente</SelectItem>
                        <SelectItem value="Trámites">Trámites</SelectItem>
                        <SelectItem value="Ley de Ingresos">Ley de Ingresos</SelectItem>
                        <SelectItem value="Infracciones">Infracciones</SelectItem>
                        <SelectItem value="Administración">Administración</SelectItem>
                      </SelectContent>
                    </Select>
                    {initialPath && (
                      <p className="text-xs text-muted-foreground">
                        Seleccionada automáticamente desde la ruta
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="subcategoria"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subcategoría</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Subcategoría"
                        {...field}
                        readOnly={!!initialPath}
                        className={initialPath ? "bg-gray-50" : ""}
                      />
                    </FormControl>
                    {initialPath && (
                      <p className="text-xs text-muted-foreground">
                        Generada automáticamente desde la ruta
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="orden_visualizacion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Orden de Visualización</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Ingrese el orden de visualización"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="path"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Path</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ingrese el path"
                        {...field}
                        readOnly={!!initialPath}
                        className={initialPath ? "bg-gray-50" : ""}
                      />
                    </FormControl>
                    {/* {initialPath && (
                      <p className="text-xs text-muted-foreground">
                        Este path se asociará automáticamente con la ruta seleccionada
                      </p>
                    )} */}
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

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={createMutation.isPending}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" disabled={createMutation.isPending} variant={"save"}>
                {createMutation.isPending ? (
                  <ButtonLoader />
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Crear Módulo
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
