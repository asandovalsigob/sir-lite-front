'use client';

import { motion } from 'motion/react';
import { Loader2, Zap } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { getAccionById, getNivelesCriticidad, updateAccion } from '@/actions/accionActions';
import { getModulos } from '@/actions/moduloActions';
import { ModalLoader } from '@/components/shared/Loaders';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { IUpdateAccion } from '@/interfaces/accionInterfaces';
import { IModulo } from '@/interfaces/moduloInterfaces';
import { AccionFormData, accionSchema } from '@/schemas/accionSchema';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';

interface EditAccionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accionId: number | null;
}

export const EditAccionModal = ({ open, onOpenChange, accionId }: EditAccionModalProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<AccionFormData>({
    resolver: zodResolver(accionSchema),
    defaultValues: {
      id_modulo: 0,
      codigo: '',
      nombre: '',
      descripcion: '',
      requiere_autorizacion: false,
      nivel_criticidad: '',
      orden_visualizacion: 1,
      activo: true,
    },
  });

  // Query para niveles de criticidad
  const { data: nivelesCriticidad = [] } = useQuery<string[]>({
    queryKey: ['niveles-criticidad'],
    queryFn: async () => {
      const result = await getNivelesCriticidad();
      if (result.error) throw new Error(result.message);
      return result.data ?? [];
    },
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });

  // Query para módulos
  const { data: modulos = [] } = useQuery<IModulo[]>({
    queryKey: ['modulos'],
    queryFn: async () => {
      const result = await getModulos();
      if (result.error) throw new Error(result.message);
      return result.data ?? [];
    },
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });

  // Query para obtener datos de la acción
  const {
    data: accionData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['accion', accionId],
    queryFn: async () => {
      if (!accionId) throw new Error('ID de acción no válido');
      const result = await getAccionById(accionId);
      if (result.error || !result.data) throw new Error(result.message);
      return result.data;
    },
    enabled: open && accionId !== null,
    staleTime: 0,
  });

  // Mutation para actualizar acción
  const updateMutation = useMutation({
    mutationFn: (data: IUpdateAccion) => updateAccion(data),
    onSuccess: (result) => {
      if (result.error) {
        toast({
          title: 'Error',
          description: result.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Acción actualizada',
          description: result.message,
        });
        queryClient.invalidateQueries({ queryKey: ['acciones'] });
        queryClient.invalidateQueries({ queryKey: ['accion', accionId] });
        onOpenChange(false);
      }
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'No se pudo actualizar la acción',
        variant: 'destructive',
      });
    },
  });

  // Resetear formulario cuando se carguen los datos de la acción
  useEffect(() => {
    if (accionData) {
      form.reset({
        id_modulo: accionData.id_modulo,
        codigo: accionData.codigo,
        nombre: accionData.nombre,
        descripcion: accionData.descripcion || '',
        requiere_autorizacion: accionData.requiere_autorizacion,
        nivel_criticidad: accionData.nivel_criticidad,
        orden_visualizacion: accionData.orden_visualizacion,
        activo: accionData.activo,
      });
    }
  }, [accionData, form]);

  // Manejar errores de carga
  useEffect(() => {
    if (error) {
      toast({
        title: 'Error',
        description: 'No se pudo cargar la información de la acción',
        variant: 'destructive',
      });
      onOpenChange(false);
    }
  }, [error, toast, onOpenChange]);

  const handleSubmit = (data: AccionFormData) => {
    if (!accionId) return;

    const updateData: IUpdateAccion = {
      id_modulo_accion: accionId,
      id_modulo: data.id_modulo,
      codigo: data.codigo,
      nombre: data.nombre,
      descripcion: data.descripcion,
      requiere_autorizacion: data.requiere_autorizacion,
      nivel_criticidad: data.nivel_criticidad,
      orden_visualizacion: data.orden_visualizacion,
      activo: data.activo,
    };

    updateMutation.mutate(updateData);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!updateMutation.isPending && !isLoading) {
      onOpenChange(newOpen);
      if (!newOpen) {
        form.reset();
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <DialogHeader>
            <motion.div
              className="flex justify-between items-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.3 }}
            >
              <div>
                <DialogTitle className="flex items-center">
                  <div className="bg-blue-100 p-2 rounded-lg mr-3">
                    <Zap className="w-5 h-5 text-blue-700" />
                  </div>
                  Editar Acción
                  {accionData && (
                    <span className="ml-2 text-sm font-normal text-muted-foreground">
                      - {accionData.nombre}
                    </span>
                  )}
                </DialogTitle>
                <DialogDescription>
                  Modifique la información de la acción seleccionada.
                </DialogDescription>
              </div>
              <motion.div
                className="flex gap-2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15, duration: 0.3 }}
              >
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOpenChange(false)}
                  disabled={updateMutation.isPending}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={updateMutation.isPending}
                  variant="save"
                  form="edit-accion-form"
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
              </motion.div>
            </motion.div>
          </DialogHeader>
        </motion.div>

        {isLoading ? (
          <ModalLoader text="Cargando información de la acción..." />
        ) : (
          <>
            <Form {...form}>
              <motion.form
                id="edit-accion-form"
                onSubmit={form.handleSubmit(handleSubmit)}
                className="space-y-6"
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.05,
                      delayChildren: 0.1,
                    },
                  },
                }}
              >
                <motion.div
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.05,
                      },
                    },
                  }}
                >
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
                    }}
                  >
                    <FormField
                      control={form.control}
                      name="codigo"
                      render={({ field }) => (
                      <FormItem>
                        <FormLabel>Código</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Ingrese el código de la acción"
                            {...field}
                            onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                            style={{ textTransform: 'uppercase' }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    />
                  </motion.div>

                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
                    }}
                  >
                    <FormField
                      control={form.control}
                      name="nombre"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Ingrese el nombre de la acción"
                              {...field}
                              onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                              style={{ textTransform: 'uppercase' }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </motion.div>
                </motion.div>

                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
                  }}
                >
                  <FormField
                    control={form.control}
                    name="descripcion"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Descripción</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Descripción de la acción..."
                            {...field}
                            onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                            style={{ textTransform: 'uppercase' }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </motion.div>

                <motion.div
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.05,
                      },
                    },
                  }}
                >
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
                    }}
                  >
                    <FormField
                      control={form.control}
                      name="id_modulo"
                      render={({ field }) => (
                        <FormItem>
                        <FormLabel>Módulo</FormLabel>
                        <Select
                          onValueChange={(value) => field.onChange(Number(value))}
                          value={String(field.value)}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar módulo" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {modulos.map((modulo) => (
                              <SelectItem key={modulo.id_modulo} value={String(modulo.id_modulo)}>
                                {modulo.nombre} ({modulo.codigo})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  </motion.div>

                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
                    }}
                  >
                    <FormField
                      control={form.control}
                      name="nivel_criticidad"
                      render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nivel de Criticidad</FormLabel>
                        <Select
                          onValueChange={(value) => field.onChange(value.toUpperCase())}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar nivel" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {nivelesCriticidad.map((nivel) => (
                              <SelectItem key={nivel} value={nivel}>
                                {nivel.charAt(0).toUpperCase() + nivel.slice(1)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  </motion.div>
                </motion.div>

                <motion.div
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.05,
                      },
                    },
                  }}
                >
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
                    }}
                  >
                    <FormField
                      control={form.control}
                      name="orden_visualizacion"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Orden de Visualización</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="1"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormDescription>
                            Número que determina el orden de visualización
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </motion.div>
                </motion.div>

                <motion.div
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.05,
                      },
                    },
                  }}
                >
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
                    }}
                  >
                    <FormField
                      control={form.control}
                      name="requiere_autorizacion"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-4 border rounded-md">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>¿Requiere autorización?</FormLabel>
                            <FormDescription>
                              Esta acción necesita aprobación para ejecutarse
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />
                  </motion.div>

                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
                    }}
                  >
                    <FormField
                      control={form.control}
                      name="activo"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-4 border rounded-md">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>¿Activa?</FormLabel>
                            <FormDescription>
                              La acción está activa y disponible
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />
                  </motion.div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.2 }}
                >
                </motion.div>
              </motion.form>
            </Form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}