"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";

import { updateTipoInfraccion } from "@/actions/tiposInfraccionActions";
import { tipoInfraccionEditSchema, TipoInfraccionEditFormData } from "@/schemas/tiposInfraccionSchema";
import { IGetTipoInfraccionResponse } from "@/interfaces/tiposInfraccionInterface";

interface EditTipoInfraccionModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  tipoInfraccion: IGetTipoInfraccionResponse;
  onSuccess: () => void;
}

export function EditTipoInfraccionModal({
  isOpen,
  onOpenChange,
  tipoInfraccion,
  onSuccess,
}: EditTipoInfraccionModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<TipoInfraccionEditFormData>({
    resolver: zodResolver(tipoInfraccionEditSchema),
    defaultValues: {
      codigo: tipoInfraccion.codigo,
      nombre: tipoInfraccion.nombre,
      descripcion: tipoInfraccion.descripcion,
      requiereVehiculo: tipoInfraccion.requiereVehiculo,
      activo: tipoInfraccion.activo,
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        codigo: tipoInfraccion.codigo,
        nombre: tipoInfraccion.nombre,
        descripcion: tipoInfraccion.descripcion,
        requiereVehiculo: tipoInfraccion.requiereVehiculo,
        activo: tipoInfraccion.activo,
      });
    }
  }, [isOpen, tipoInfraccion, form]);

  async function onSubmit(data: TipoInfraccionEditFormData) {
    setIsLoading(true);
    try {
      const result = await updateTipoInfraccion(tipoInfraccion.idTipoInfraccion, data);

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
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle>Editar Tipo de Infracción</DialogTitle>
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
                form="edit-tipo-infraccion-form"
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
          <form id="edit-tipo-infraccion-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="codigo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Código</FormLabel>
                  <FormControl>
                    <Input placeholder="PEATONAL" {...field} />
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
                    <Input placeholder="Peatonal" {...field} />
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
                    <Textarea placeholder="Infracción a peatones o sin vehículos" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="requiereVehiculo"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <FormLabel className="cursor-pointer">Requiere Vehículo</FormLabel>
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
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <FormLabel className="cursor-pointer">Tipo Activo</FormLabel>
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
}
