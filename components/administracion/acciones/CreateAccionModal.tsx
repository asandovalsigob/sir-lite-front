'use client';

import { motion } from 'motion/react';
import { useForm } from 'react-hook-form';
import { Zap, Plus } from 'lucide-react';
import { ButtonLoader } from '@/components/shared/Loaders';
import { zodResolver } from '@hookform/resolvers/zod';
import { AccionFormData, accionSchema } from '@/schemas/accionSchema';
import { createAccion, getNivelesCriticidad } from '@/actions/accionActions';
import { getModulos } from '@/actions/moduloActions';
import { IModulo } from '@/interfaces/moduloInterfaces';
import { useToast } from '@/components/ui/use-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export const CreateAccionModal = () => {
  const [open, setOpen] = useState(false);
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

  // Mutation para crear acción
  const createMutation = useMutation({
    mutationFn: createAccion,
    onSuccess: (result) => {
      if (result.error) {
        toast({
          title: 'Error',
          description: result.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Acción creada',
          description: result.message,
        });
        queryClient.invalidateQueries({ queryKey: ['acciones'] });
        form.reset();
        setOpen(false);
      }
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'No se pudo crear la acción',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (data: AccionFormData) => {
    createMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Crear Nueva Acción
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <div className="bg-blue-100 p-2 rounded-lg mr-3">
                <Zap className="w-5 h-5 text-blue-700" />
              </div>
              Crear Nueva Acción
            </DialogTitle>
            <DialogDescription>
              Complete la información para crear una nueva acción en el sistema.
            </DialogDescription>
          </DialogHeader>
        </motion.div>

        <Form {...form}>
          <motion.form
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
                          <SelectTrigger className="w-full">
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
                          <SelectTrigger className="w-full">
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
              transition={{ delay: 0.4, duration: 0.2 }}
            >
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancelar</Button>
                </DialogClose>
                <Button type="submit" disabled={createMutation.isPending} variant={"save"}>
                  {createMutation.isPending ? (
                    <>
                      <ButtonLoader size="sm" />
                      Creando...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Crear acción
                    </>
                  )}
                </Button>
              </DialogFooter>
            </motion.div>
          </motion.form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
