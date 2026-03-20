"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import { updateEstadoRetiro } from "@/actions/estadosRetiroActions";
import { IGetEstadoRetiroResponse } from "@/interfaces/estadosRetiroInterfaces";
import { updateEstadoRetiroSchema, UpdateEstadoRetiroFormData } from "@/schemas/estadosRetiroSchema";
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
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { Textarea } from "@/components/ui/textarea";

interface EditEstadoRetiroModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  estado: IGetEstadoRetiroResponse;
  onSuccess: () => void;
}

export function EditEstadoRetiroModal({ isOpen, onOpenChange, estado, onSuccess }: EditEstadoRetiroModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<UpdateEstadoRetiroFormData>({
    resolver: zodResolver(updateEstadoRetiroSchema),
    defaultValues: {
      codigo: estado.codigo,
      nombre: estado.nombre,
      descripcion: estado.descripcion,
      activo: estado.activo,
    },
    mode: "onBlur",
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        codigo: estado.codigo.replaceAll(" ", "_").toUpperCase(),
        nombre: estado.nombre,
        descripcion: estado.descripcion,
        activo: estado.activo,
      });
    }
  }, [estado, form, isOpen]);

  async function onSubmit(values: UpdateEstadoRetiroFormData) {
    setIsLoading(true);
    try {
      const result = await updateEstadoRetiro(estado.idEstadoRetiro, values);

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
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <div className="flex items-center justify-between gap-3">
            <DialogTitle>Editar Estado de Retiro</DialogTitle>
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
                form="edit-estado-retiro-form"
                variant="save"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  "Guardar"
                )}
              </Button>
            </div>
          </div>
        </DialogHeader>
        <Form {...form}>
          <form
            id="edit-estado-retiro-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="codigo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Código</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ingresa el código"
                      value={field.value}
                      onChange={(e) => {
                        const v = e.target.value.replaceAll(" ", "_").toUpperCase();
                        field.onChange(v);
                      }}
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
                    <Input placeholder="Ingresa el nombre" {...field} />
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
                    <Textarea placeholder="Ingresa la descripción" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="activo"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-3">
                  <FormLabel className="cursor-pointer">Estado activo</FormLabel>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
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
