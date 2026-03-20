"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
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
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";

import { updateTipoAdeudo } from "@/actions/tiposAdeudoActions";
import { tipoAdeudoEditSchema, TipoAdeudoEditFormData } from "@/schemas/tiposAdeudoSchema";
import { IGetTipoAdeudoResponse } from "@/interfaces/tiposAdeudoInterfaces";

interface EditTipoAdeudoModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  tipoAdeudo: IGetTipoAdeudoResponse;
  onSuccess: () => void;
}

export function EditTipoAdeudoModal({
  isOpen,
  onOpenChange,
  tipoAdeudo,
  onSuccess,
}: EditTipoAdeudoModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<TipoAdeudoEditFormData>({
    resolver: zodResolver(tipoAdeudoEditSchema),
    defaultValues: {
      nombre: tipoAdeudo.nombre,
      descripcion: tipoAdeudo.descripcion,
      clasificacionIngreso: tipoAdeudo.clasificacionIngreso,
      cuentaContable: tipoAdeudo.cuentaContable,
      permiteDescuentos: tipoAdeudo.permiteDescuentos,
      permiteReincidencia: tipoAdeudo.permiteReincidencia,
      requiereVehiculo: tipoAdeudo.requiereVehiculo,
      requierePropiedad: tipoAdeudo.requierePropiedad,
      requiereNegocio: tipoAdeudo.requiereNegocio,
      generaRecargos: tipoAdeudo.generaRecargos,
      activo: tipoAdeudo.activo,
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        nombre: tipoAdeudo.nombre,
        descripcion: tipoAdeudo.descripcion,
        clasificacionIngreso: tipoAdeudo.clasificacionIngreso,
        cuentaContable: tipoAdeudo.cuentaContable,
        permiteDescuentos: tipoAdeudo.permiteDescuentos,
        permiteReincidencia: tipoAdeudo.permiteReincidencia,
        requiereVehiculo: tipoAdeudo.requiereVehiculo,
        requierePropiedad: tipoAdeudo.requierePropiedad,
        requiereNegocio: tipoAdeudo.requiereNegocio,
        generaRecargos: tipoAdeudo.generaRecargos,
        activo: tipoAdeudo.activo,
      });
    }
  }, [isOpen, tipoAdeudo, form]);

  async function onSubmit(data: TipoAdeudoEditFormData) {
    setIsLoading(true);
    try {
      const result = await updateTipoAdeudo(tipoAdeudo.idTipoAdeudo, data);

      if (result.error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: result.message,
        });
        return;
      }

      toast({
        title: "Éxito",
        description: result.message,
      });

      onOpenChange(false);
      onSuccess();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle>Editar Tipo de Adeudo</DialogTitle>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button 
                type="submit" 
                disabled={isLoading}
                variant="save"
                form="edit-tipo-adeudo-form"
              >
                {isLoading ? (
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
          <form id="edit-tipo-adeudo-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Información General */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-700">Información General</h3>
              
              <FormField
                control={form.control}
                name="nombre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Infracciones de Tránsito" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="descripcion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Descripción detallada del tipo de adeudo" 
                        className="resize-none"
                        rows={3}
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="clasificacionIngreso"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Clasificación de Ingreso</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: MULTAS" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cuentaContable"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cuenta Contable</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: 4-001-001" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Características del Adeudo */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-sm font-semibold text-gray-700">Características del Adeudo</h3>
              
              <div className="grid grid-cols-1 gap-3">
                <FormField
                  control={form.control}
                  name="permiteDescuentos"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="cursor-pointer">Permite Descuentos</FormLabel>
                        <FormDescription>
                          El adeudo puede aplicar descuentos
                        </FormDescription>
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
                  name="permiteReincidencia"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="cursor-pointer">Permite Reincidencia</FormLabel>
                        <FormDescription>
                          Se puede aplicar múltiples veces
                        </FormDescription>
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
                  name="generaRecargos"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="cursor-pointer">Genera Recargos</FormLabel>
                        <FormDescription>
                          Aplica recargos por mora
                        </FormDescription>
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
              </div>
            </div>

            {/* Requisitos */}
            <div className="space-y-4 border-t pt-4">
              <h3 className="text-sm font-semibold text-gray-700">Requisitos</h3>
              
              <div className="grid grid-cols-1 gap-3">
                <FormField
                  control={form.control}
                  name="requiereVehiculo"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="cursor-pointer">Requiere Vehículo</FormLabel>
                        <FormDescription>
                          Debe estar asociado a un vehículo
                        </FormDescription>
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
                  name="requierePropiedad"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="cursor-pointer">Requiere Propiedad</FormLabel>
                        <FormDescription>
                          Debe estar asociado a una propiedad
                        </FormDescription>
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
                  name="requiereNegocio"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel className="cursor-pointer">Requiere Negocio</FormLabel>
                        <FormDescription>
                          Debe estar asociado a un negocio
                        </FormDescription>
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
              </div>
            </div>

            {/* Estado */}
            <div className="border-t pt-4">
              <FormField
                control={form.control}
                name="activo"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                    <FormLabel className="cursor-pointer">Tipo de Adeudo Activo</FormLabel>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
