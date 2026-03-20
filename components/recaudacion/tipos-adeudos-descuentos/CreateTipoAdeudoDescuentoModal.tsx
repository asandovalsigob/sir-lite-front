"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Loader, X, Save } from "lucide-react";
import { toast } from "sonner";
import {
  createTipoAdeudoDescuentoSchema,
  CreateTipoAdeudoDescuentoFormData,
} from "@/schemas/tipoAdeudoDescuentoSchema";
import { createTipoAdeudoDescuento } from "@/actions/tipoAdeudoDescuentoActions";
import { useSession } from "next-auth/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getTiposAdeudo } from "@/actions/tiposAdeudoActions";
import { getDescuentos } from "@/actions/descuentosActions";
import { IGetTipoAdeudoResponse } from "@/interfaces/tiposAdeudoInterfaces";
import { IGetDescuentoResponse } from "@/interfaces/ley-de-ingresos/descuentosInterface";
import { Card, CardContent } from "@/components/ui/card";

interface CreateTipoAdeudoDescuentoModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CreateTipoAdeudoDescuentoModal({
  isOpen,
  onOpenChange,
  onSuccess,
}: CreateTipoAdeudoDescuentoModalProps) {
  const { data: session } = useSession();
  const [tiposAdeudos, setTiposAdeudos] = useState<IGetTipoAdeudoResponse[]>([]);
  const [descuentos, setDescuentos] = useState<IGetDescuentoResponse[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);

  const form = useForm<CreateTipoAdeudoDescuentoFormData>({
    resolver: zodResolver(createTipoAdeudoDescuentoSchema),
    mode: "onBlur",
    defaultValues: {
      idTipoAdeudo: 0,
      idDescuento: 0,
      aplicaAutomaticamente: false,
      prioridadEspecifica: 0,
      activo: true,
      condicionesEspeciales: {},
      parametrosEspecificos: {},
    },
  });

  // Cargar opciones cuando el modal se abre
  useEffect(() => {
    if (isOpen) {
      loadOptions();
    }
  }, [isOpen]);

  async function loadOptions() {
    setIsLoadingOptions(true);
    try {
      const [tiposResult, descuentosResult] = await Promise.all([
        getTiposAdeudo(),
        getDescuentos(),
      ]);

      if (!tiposResult.error && tiposResult.data) {
        setTiposAdeudos(tiposResult.data);
      }
      if (!descuentosResult.error && descuentosResult.data) {
        setDescuentos(descuentosResult.data);
      }
    } catch (error) {
      console.error("❌ Error loading options:", error);
      toast.error("Error al cargar las opciones");
    } finally {
      setIsLoadingOptions(false);
    }
  }

  async function onSubmit(data: CreateTipoAdeudoDescuentoFormData) {
    const result = await createTipoAdeudoDescuento({
      ...data,
      idUsuarioConfiguracion: session?.user?.id_user || 0,
    });

    if (result.error) {
      toast.error(result.message);
    } else {
      toast.success("✅ Relación creada correctamente");
      form.reset();
      onSuccess();
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between pr-8">
          <DialogTitle>Crear Nueva Relación</DialogTitle>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="save"
              onClick={form.handleSubmit(onSubmit)}
              disabled={form.formState.isSubmitting || isLoadingOptions}
              className="gap-2"
            >
              {form.formState.isSubmitting ? (
                <>
                  <Loader className="h-4 w-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Guardar
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                form.reset();
                onOpenChange(false);
              }}
              className="gap-2"
            >
              <X className="h-4 w-4" />
              Cancelar
            </Button>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Sección 1: Selección de Tipo de Adeudo y Descuento */}
            <Card>
              <CardContent className="pt-6 space-y-4">
                <h3 className="font-semibold text-lg">Información Principal</h3>

                <FormField
                  control={form.control}
                  name="idTipoAdeudo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Tipo de Adeudo <span className="text-red-500">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(Number(value))}
                        value={field.value ? String(field.value) : ""}
                        disabled={isLoadingOptions}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Selecciona un tipo de adeudo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {tiposAdeudos.map((tipo) => (
                            <SelectItem
                              key={tipo.idTipoAdeudo}
                              value={String(tipo.idTipoAdeudo)}
                            >
                              {tipo.nombre} ({tipo.codigo})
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
                  name="idDescuento"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Descuento <span className="text-red-500">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(Number(value))}
                        value={field.value ? String(field.value) : ""}
                        disabled={isLoadingOptions}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Selecciona un descuento" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {descuentos.map((desc) => (
                            <SelectItem
                              key={desc.idDescuento}
                              value={String(desc.idDescuento)}
                            >
                              {desc.nombre} ({desc.codigo}) - {desc.valor}%
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Sección 2: Configuración de Aplicación */}
            <Card>
              <CardContent className="pt-6 space-y-4">
                <h3 className="font-semibold text-lg">Configuración de Aplicación</h3>

                <FormField
                  control={form.control}
                  name="prioridadEspecifica"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prioridad</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Ej: 1"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <p className="text-xs text-gray-500 mt-1">
                        Número de prioridad para la aplicación del descuento
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="aplicaAutomaticamente"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between p-4 border rounded-lg bg-gray-50">
                      <div>
                        <FormLabel>¿Aplicar Automáticamente?</FormLabel>
                        <p className="text-xs text-gray-500 mt-1">
                          Si está habilitado, el descuento se aplicará automáticamente
                        </p>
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

                <FormField
                  control={form.control}
                  name="activo"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between p-4 border rounded-lg bg-gray-50">
                      <div>
                        <FormLabel>¿Activo?</FormLabel>
                        <p className="text-xs text-gray-500 mt-1">
                          La relación solo funciona si está activa
                        </p>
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
              </CardContent>
            </Card>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
