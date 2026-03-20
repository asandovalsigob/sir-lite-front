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
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";

import { updateUsoVehiculo } from "@/actions/usosVehiculoActions";
import { usoVehiculoEditSchema, UsoVehiculoEditFormData } from "@/schemas/usosVehiculoSchema";
import { IGetUsoVehiculoResponse } from "@/interfaces/usosVehiculoInterface";

interface EditUsoVehiculoModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  usoVehiculo: IGetUsoVehiculoResponse;
  onSuccess: () => void;
}

export function EditUsoVehiculoModal({
  isOpen,
  onOpenChange,
  usoVehiculo,
  onSuccess,
}: EditUsoVehiculoModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<UsoVehiculoEditFormData>({
    resolver: zodResolver(usoVehiculoEditSchema),
    defaultValues: {
      codigo: usoVehiculo.codigo,
      nombre: usoVehiculo.nombre,
      descripcion: usoVehiculo.descripcion,
      requierePermisoEspecial: usoVehiculo.requierePermisoEspecial,
      activo: usoVehiculo.activo,
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        codigo: usoVehiculo.codigo,
        nombre: usoVehiculo.nombre,
        descripcion: usoVehiculo.descripcion,
        requierePermisoEspecial: usoVehiculo.requierePermisoEspecial,
        activo: usoVehiculo.activo,
      });
    }
  }, [isOpen, usoVehiculo, form]);

  async function onSubmit(data: UsoVehiculoEditFormData) {
    setIsLoading(true);
    try {
      const result = await updateUsoVehiculo(usoVehiculo.idUsoVehiculo, data);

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
            <DialogTitle>Editar Uso de Vehículo</DialogTitle>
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
                form="edit-uso-vehiculo-form"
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
          <form id="edit-uso-vehiculo-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="codigo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Código</FormLabel>
                  <FormControl>
                    <Input placeholder="PART" {...field} />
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
                    <Input placeholder="Particular" {...field} />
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
                    <Textarea placeholder="Vehículo de uso particular o privado" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="requierePermisoEspecial"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <FormLabel className="cursor-pointer">Requiere Permiso Especial</FormLabel>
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
                  <FormLabel className="cursor-pointer">Activo</FormLabel>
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
