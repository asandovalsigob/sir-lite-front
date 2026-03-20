"use client";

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
  updateTipoAdeudoDescuentoSchema,
  UpdateTipoAdeudoDescuentoFormData,
} from "@/schemas/tipoAdeudoDescuentoSchema";
import { updateTipoAdeudoDescuento } from "@/actions/tipoAdeudoDescuentoActions";
import { IGetTipoAdeudoDescuentoResponse } from "@/interfaces/tipoAdeudoDescuentoInterfaces";
import { Card, CardContent } from "@/components/ui/card";

interface EditTipoAdeudoDescuentoModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  record: IGetTipoAdeudoDescuentoResponse;
  onSuccess: () => void;
}

export function EditTipoAdeudoDescuentoModal({
  isOpen,
  onOpenChange,
  record,
  onSuccess,
}: EditTipoAdeudoDescuentoModalProps) {
  const form = useForm<UpdateTipoAdeudoDescuentoFormData>({
    resolver: zodResolver(updateTipoAdeudoDescuentoSchema),
    mode: "onBlur",
    defaultValues: {
      prioridadEspecifica: record.prioridadEspecifica,
      aplicaAutomaticamente: record.aplicaAutomaticamente,
      activo: record.activo,
      condicionesEspeciales: record.condicionesEspeciales,
      parametrosEspecificos: record.parametrosEspecificos,
    },
  });

  async function onSubmit(data: UpdateTipoAdeudoDescuentoFormData) {
    const result = await updateTipoAdeudoDescuento(
      record.idTipoAdeudoDescuento,
      data
    );

    if (result.error) {
      toast.error(result.message);
    } else {
      toast.success("✅ Relación actualizada correctamente");
      form.reset();
      onSuccess();
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between pr-8">
          <DialogTitle>Editar Relación</DialogTitle>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="save"
              onClick={form.handleSubmit(onSubmit)}
              disabled={form.formState.isSubmitting}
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
            {/* Información de la relación */}
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <p className="text-sm">
                    <strong>Tipo de Adeudo:</strong>{" "}
                    {record.tipos_adeudo?.nombre} ({record.tipos_adeudo?.codigo})
                  </p>
                  <p className="text-sm">
                    <strong>Descuento:</strong> {record.descuentos?.nombre} (
                    {record.descuentos?.codigo}) - {record.descuentos?.valor}%
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Sección: Configuración de Aplicación */}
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
