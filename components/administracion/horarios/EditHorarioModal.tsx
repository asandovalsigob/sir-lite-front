'use client';

import { getHorarioById, getHorariosAplicaTipos, getHorariosTipos, updateHorario } from '@/actions/horarioActions';
import { useToast } from '@/components/ui/use-toast';
import { IHorario, IUpdateHorario } from '@/interfaces/horarioInterfaces';
import { HorarioFormData, horarioSchema } from '@/schemas/horarioSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import { ModalLoader } from '@/components/shared/Loaders';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Calendar, ChevronDown, ChevronUp, Clock, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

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

interface EditHorarioModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  horarioId: number | null;
  uppercaseFields?: boolean;
  onUpdate?: (updatedHorario: IHorario) => void;
}

export const EditHorarioModal = ({ open, onOpenChange, horarioId, uppercaseFields = false, onUpdate }: EditHorarioModalProps) => {
  const { toast } = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [horarioData, setHorarioData] = useState<IHorario | null>(null);
  const [tiposHorario, setTiposHorario] = useState<string[]>([]);
  const [tiposAplicacion, setTiposAplicacion] = useState<string[]>([]);
  const [diasExpandidos, setDiasExpandidos] = useState<Record<DiaSemana, boolean>>({
    lunes: false,
    martes: false,
    miercoles: false,
    jueves: false,
    viernes: false,
    sabado: false,
    domingo: false,
  });
  const router = useRouter();

  const defaultFormValues = useMemo(
    () => ({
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
    }),
    []
  );

  const form = useForm<HorarioFormData>({
    resolver: zodResolver(horarioSchema),
    defaultValues: defaultFormValues,
  });

  const parseHorarioSemanal = useCallback((horarioSemanal: IHorario['horario_semanal']) => {
    const result: HorarioFormData['horario_semanal'] = {
      lunes: null,
      martes: null,
      miercoles: null,
      jueves: null,
      viernes: null,
      sabado: null,
      domingo: null,
    };

    diasSemana.forEach((dia) => {
      const value = horarioSemanal[dia.key];
      if (typeof value === 'string' && value) {
        const [entrada, salida] = value.split('-');
        result[dia.key] = {
          entrada: entrada || undefined,
          salida: salida || undefined,
          descanso_inicio: undefined,
          descanso_fin: undefined,
        };
      } else if (value && typeof value === 'object') {
        result[dia.key] = {
          entrada: value.entrada || undefined,
          salida: value.salida || undefined,
          descanso_inicio: value.descanso_inicio || undefined,
          descanso_fin: value.descanso_fin || undefined,
        };
      } else {
        result[dia.key] = null;
      }
    });

    return result;
  }, []);

  const formatHorarioSemanalForBackend = useCallback((horarioSemanal: HorarioFormData['horario_semanal'], useStringFormat: boolean) => {
    const result: IHorario['horario_semanal'] = {};
    diasSemana.forEach((dia) => {
      const dayData = horarioSemanal[dia.key];
      if (dayData && dayData.entrada && dayData.salida) {
        if (useStringFormat) {
          result[dia.key] = `${dayData.entrada}-${dayData.salida}`;
        } else {
          result[dia.key] = {
            entrada: dayData.entrada,
            salida: dayData.salida,
            descanso_inicio: dayData.descanso_inicio,
            descanso_fin: dayData.descanso_fin,
          };
        }
      } else {
        result[dia.key] = null;
      }
    });
    return result;
  }, []);


  const loadHorarioData = useCallback(async () => {
    if (!horarioId) return;

    setIsLoading(true);
    try {
      const [horarioRes, tiposRes, aplicacionRes] = await Promise.all([
        getHorarioById(horarioId),
        getHorariosTipos(),
        getHorariosAplicaTipos(),
      ]);

      if (horarioRes.error || !horarioRes.data) {
        toast({
          title: 'Error',
          description: horarioRes.message,
          variant: 'destructive',
        });
        onOpenChange(false);
        return;
      }

      if (!tiposRes.error && tiposRes.data) {
        setTiposHorario(tiposRes.data);
      } else {
        setTiposHorario([]);
        toast({
          title: 'Error',
          description: tiposRes.message || 'No se pudieron cargar los tipos de horario',
          variant: 'destructive',
        });
      }

      if (!aplicacionRes.error && aplicacionRes.data) {
        setTiposAplicacion(aplicacionRes.data);
      } else {
        setTiposAplicacion([]);
        toast({
          title: 'Error',
          description: aplicacionRes.message || 'No se pudieron cargar los tipos de aplicación',
          variant: 'destructive',
        });
      }

      const horario = horarioRes.data;
      setHorarioData(horario);

      const nuevosDiasExpandidos: Record<DiaSemana, boolean> = {
        lunes: false,
        martes: false,
        miercoles: false,
        jueves: false,
        viernes: false,
        sabado: false,
        domingo: false,
      };

      diasSemana.forEach((dia) => {
        const dayData = horario.horario_semanal[dia.key];
        nuevosDiasExpandidos[dia.key] = Boolean(
          (typeof dayData === 'string' && dayData) ||
          (dayData && typeof dayData === 'object' && (dayData.entrada || dayData.salida))
        );
      });
      setDiasExpandidos(nuevosDiasExpandidos);

      form.reset({
        codigo: uppercaseFields ? (horario.codigo || '').toUpperCase() : horario.codigo || '',
        nombre: uppercaseFields ? (horario.nombre || '').toUpperCase() : horario.nombre || '',
        descripcion: horario.descripcion
          ? uppercaseFields
            ? horario.descripcion.toUpperCase()
            : horario.descripcion
          : '',
        horario_semanal: parseHorarioSemanal(horario.horario_semanal),
        tipo_horario: uppercaseFields ? (horario.tipo_horario || '').toUpperCase() : horario.tipo_horario || '',
        aplica_a_tipo: uppercaseFields ? (horario.aplica_a_tipo || '').toUpperCase() : horario.aplica_a_tipo || '',
        activo: horario.activo ?? true,
      });
    } catch {
      toast({
        title: 'Error',
        description: 'No se pudo cargar la información del horario',
        variant: 'destructive',
      });
      onOpenChange(false);
    } finally {
      setIsLoading(false);
    }
  }, [horarioId, toast, onOpenChange, form, uppercaseFields, parseHorarioSemanal]);

  useEffect(() => {
    if (open && horarioId) {
      loadHorarioData();
    }
  }, [open, horarioId, loadHorarioData]);

  const toggleDia = useCallback((dia: DiaSemana) => {
    const path = `horario_semanal.${dia}` as const;
    const currentValue = form.getValues(path);

    if (currentValue === null) {
      form.setValue(path, {
        entrada: '08:00',
        salida: '17:00',
        descanso_inicio: '12:00',
        descanso_fin: '13:00',
      });
      setDiasExpandidos((prev) => ({ ...prev, [dia]: true }));
    } else {
      form.setValue(path, null);
      setDiasExpandidos((prev) => ({ ...prev, [dia]: false }));
    }
  }, [form]);

  const aplicarATodosLosDias = useCallback(() => {
    const lunesValue = form.getValues('horario_semanal.lunes');
    if (lunesValue && lunesValue.entrada && lunesValue.salida) {
      diasSemana.forEach((dia) => {
        if (dia.key !== 'lunes') {
          form.setValue(`horario_semanal.${dia.key}` as const, lunesValue);
          setDiasExpandidos((prev) => ({ ...prev, [dia.key]: true }));
        }
      });
    }
  }, [form]);


  const handleSubmit = useCallback(
    async (data: HorarioFormData) => {
      if (!horarioId || !horarioData) return;

      setIsSubmitting(true);

      try {
        const useStringFormat = Object.values(horarioData.horario_semanal).some(
          (value) => typeof value === 'string' && value
        );

        const updateData: IUpdateHorario = {
          id_horario: horarioId,
          ...data,
          horario_semanal: formatHorarioSemanalForBackend(data.horario_semanal, useStringFormat),
        };

        const response = await updateHorario(updateData);

        if (response.error) {
          toast({
            title: 'Error',
            description: response.message,
            variant: 'destructive',
          });
        } else {
          toast({
            title: 'Horario actualizado',
            description: response.message,
          });
          if (onUpdate && response.data) {
            onUpdate({
              ...response.data,
              horario_semanal: parseHorarioSemanal(response.data.horario_semanal),
            });
          }
          onOpenChange(false);
          router.refresh();
        }
      } catch {
        toast({
          title: 'Error',
          description: 'No se pudo actualizar el horario',
          variant: 'destructive',
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [horarioId, horarioData, toast, onOpenChange, onUpdate, formatHorarioSemanalForBackend, parseHorarioSemanal]
  );

  const handleOpenChange = useCallback(
    (newOpen: boolean) => {
      if (!isSubmitting && !isLoading) {
        onOpenChange(newOpen);
        if (!newOpen) {
          setHorarioData(null);
          setDiasExpandidos({
            lunes: false,
            martes: false,
            miercoles: false,
            jueves: false,
            viernes: false,
            sabado: false,
            domingo: false,
          });
          form.reset(defaultFormValues);
        }
      }
    },
    [isSubmitting, isLoading, onOpenChange, form, defaultFormValues]
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <div>
              <DialogTitle className="flex items-center">
                <div className="bg-blue-100 p-2 rounded-lg mr-3">
                  <Clock className="w-5 h-5 text-blue-700" />
                </div>
                Editar Horario
                {horarioData && (
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    - {uppercaseFields ? horarioData.nombre.toUpperCase() : horarioData.nombre}
                  </span>
                )}
              </DialogTitle>
              <DialogDescription>
                Modifique la información del horario seleccionado.
              </DialogDescription>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                variant="save"
                form="edit-horario-form"
              >
                {isSubmitting ? (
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

        {isLoading ? (
          <ModalLoader text="Cargando información del horario..." />
        ) : (
          <Form {...form}>
            <form id="edit-horario-form" onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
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
                          value={uppercaseFields ? (field.value || '').toUpperCase() : field.value}
                          onChange={(e) => field.onChange(uppercaseFields ? e.target.value.toUpperCase() : e.target.value)}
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
                          value={uppercaseFields ? (field.value || '').toUpperCase() : field.value}
                          onChange={(e) => field.onChange(uppercaseFields ? e.target.value.toUpperCase() : e.target.value)}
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
                        value={field.value || ''}
                        onChange={(e) => field.onChange(uppercaseFields ? e.target.value.toUpperCase() : e.target.value)}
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
                        onValueChange={(value) => field.onChange(uppercaseFields ? value.toUpperCase() : value)}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar tipo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {tiposHorario.map((tipo) => (
                            <SelectItem key={tipo} value={tipo}>
                              {uppercaseFields ? tipo.toUpperCase() : tipo}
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
                        onValueChange={(value) => field.onChange(uppercaseFields ? value.toUpperCase() : value)}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar tipo de aplicación" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {tiposAplicacion.map((tipo) => (
                            <SelectItem key={tipo} value={tipo}>
                              {uppercaseFields ? tipo.toUpperCase() : tipo}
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
                    disabled={!form.getValues('horario_semanal.lunes')?.entrada}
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
                            onClick={() =>
                              setDiasExpandidos((prev) => ({
                                ...prev,
                                [dia.key]: !prev[dia.key],
                              }))
                            }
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
                                    <Input type="time" {...field} value={field.value || ''} />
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
                                    <Input type="time" {...field} value={field.value || ''} />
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
                                  <FormLabel>Inicio descanso (opcional)</FormLabel>
                                  <FormControl>
                                    <Input type="time" {...field} value={field.value || ''} />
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
                                  <FormLabel>Fin descanso (opcional)</FormLabel>
                                  <FormControl>
                                    <Input type="time" {...field} value={field.value || ''} />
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

            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
};