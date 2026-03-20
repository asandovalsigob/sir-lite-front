'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Clock, Plus, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { ButtonLoader } from '@/components/shared/Loaders';
import { zodResolver } from '@hookform/resolvers/zod';
import { HorarioFormData, horarioSchema } from '@/schemas/horarioSchema';
import { createHorario, getHorariosTipos, getHorariosAplicaTipos } from '@/actions/horarioActions';
import { useToast } from '@/components/ui/use-toast';
import { useMutation, useQuery } from '@tanstack/react-query';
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
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

type DiaSemana = 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado' | 'domingo';

const diasSemana: { key: DiaSemana; label: string }[] = [
  { key: 'lunes', label: 'Lunes' },
  { key: 'martes', label: 'Martes' },
  { key: 'miercoles', label: 'Miércoles' },
  { key: 'jueves', label: 'Jueves' },
  { key: 'viernes', label: 'Viernes' },
  { key: 'sabado', label: 'Sábado' },
  { key: 'domingo', label: 'Domingo' },
];

export const CreateHorarioModal = () => {
  const [open, setOpen] = useState(false);
  const [diasExpandidos, setDiasExpandidos] = useState<Record<DiaSemana, boolean>>({
    lunes: false,
    martes: false,
    miercoles: false,
    jueves: false,
    viernes: false,
    sabado: false,
    domingo: false,
  });
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<HorarioFormData>({
    resolver: zodResolver(horarioSchema),
    defaultValues: {
      codigo: '',
      nombre: '',
      descripcion: '',
      horario_semanal: {
        lunes: null,
        martes: null,
        miercoles: null,
        jueves: null,
        viernes: null,
        sabado: null,
        domingo: null,
      },
      tipo_horario: '',
      aplica_a_tipo: '',
      activo: true,
    },
  });

  const { data: tiposData } = useQuery({
    queryKey: ['horarios-tipos'],
    queryFn: async () => {
      const result = await getHorariosTipos();
      if (result.error) throw new Error(result.message);
      return result.data ?? [];
    },
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });

  const { data: aplicacionData } = useQuery({
    queryKey: ['horarios-aplica-tipos'],
    queryFn: async () => {
      const result = await getHorariosAplicaTipos();
      if (result.error) throw new Error(result.message);
      return result.data ?? [];
    },
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });

  const createMutation = useMutation({
    mutationFn: createHorario,
    onSuccess: (result) => {
      if (result.error) {
        toast({
          title: 'Error',
          description: result.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Horario creado',
          description: result.message,
        });
        form.reset();
        setDiasExpandidos({
          lunes: false,
          martes: false,
          miercoles: false,
          jueves: false,
          viernes: false,
          sabado: false,
          domingo: false,
        });
        setOpen(false);
        router.refresh();
      }
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'No se pudo crear el horario',
        variant: 'destructive',
      });
    },
  });

  const toggleDia = (dia: DiaSemana) => {
    setDiasExpandidos(prev => ({
      ...prev,
      [dia]: !prev[dia],
    }));

    const path = `horario_semanal.${dia}` as const;
    const currentValue = form.getValues(path);

    if (currentValue === null) {
      form.setValue(path, {
        entrada: '08:00',
        salida: '17:00',
        descanso_inicio: '12:00',
        descanso_fin: '13:00',
      });
    } else if (currentValue) {
      form.setValue(path, null);
    }
  };

  const handleSubmit = (data: HorarioFormData) => {
    createMutation.mutate(data);
  };

  const aplicarATodosLosDias = () => {
    const lunesValue = form.getValues('horario_semanal.lunes');
    if (lunesValue) {
      diasSemana.forEach(dia => {
        if (dia.key !== 'lunes') {
          form.setValue(`horario_semanal.${dia.key}` as const, lunesValue);
          setDiasExpandidos(prev => ({ ...prev, [dia.key]: true }));
        }
      });
    }
  };

  const tiposHorario = tiposData ?? [];
  const tiposAplicacion = aplicacionData ?? [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Crear Nuevo Horario
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <div className="bg-blue-100 p-2 rounded-lg mr-3">
              <Clock className="w-5 h-5 text-blue-700" />
            </div>
            Crear Nuevo Horario
          </DialogTitle>
          <DialogDescription>
            Complete la información para crear un nuevo horario en el sistema.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="codigo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Código</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ingrese el código del horario"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                        style={{ textTransform: 'uppercase' }}
                      />
                    </FormControl>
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
                        placeholder="Ingrese el nombre del horario"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                        style={{ textTransform: 'uppercase' }}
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
                      placeholder="Descripción del horario..."
                      {...field}
                      onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                      style={{ textTransform: 'uppercase' }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="tipo_horario"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Horario</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(value.toUpperCase())}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Seleccionar tipo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {tiposHorario.map((tipo) => (
                          <SelectItem key={tipo} value={tipo.toUpperCase()}>
                            {tipo.toUpperCase()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="aplica_a_tipo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Aplica a</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(value.toUpperCase())}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Seleccionar tipo de aplicación" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {tiposAplicacion.map((tipo) => (
                          <SelectItem key={tipo} value={tipo.toUpperCase()}>
                            {tipo.toUpperCase()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="flex items-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  Horario Semanal
                </CardTitle>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={aplicarATodosLosDias}
                  disabled={!form.getValues('horario_semanal.lunes')}
                >
                  Aplicar a todos los días
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {diasSemana.map((dia) => {
                  const isActive = form.getValues(`horario_semanal.${dia.key}` as const) !== null;
                  const isExpanded = diasExpandidos[dia.key];

                  return (
                    <div key={dia.key} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={isActive}
                            onCheckedChange={() => toggleDia(dia.key)}
                          />
                          <Label className="font-medium">{dia.label}</Label>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setDiasExpandidos(prev => ({
                            ...prev,
                            [dia.key]: !prev[dia.key],
                          }))}
                          disabled={!isActive}
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>
                      </div>

                      {isActive && isExpanded && (
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4 p-4 bg-muted rounded-lg">
                          <FormField
                            control={form.control}
                            name={`horario_semanal.${dia.key}.entrada` as const}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Entrada</FormLabel>
                                <FormControl>
                                  <Input type="time" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name={`horario_semanal.${dia.key}.salida` as const}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Salida</FormLabel>
                                <FormControl>
                                  <Input type="time" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name={`horario_semanal.${dia.key}.descanso_inicio` as const}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Inicio descanso</FormLabel>
                                <FormControl>
                                  <Input type="time" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name={`horario_semanal.${dia.key}.descanso_fin` as const}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Fin descanso</FormLabel>
                                <FormControl>
                                  <Input type="time" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>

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
                    <FormLabel>¿Activo?</FormLabel>
                    <FormDescription>
                      El horario está activo y disponible para asignación
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" disabled={createMutation.isPending}>
                  Cancelar
                </Button>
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
                    Crear horario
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
