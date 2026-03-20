"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Loader2 } from "lucide-react";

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

import { updateEstado } from "@/actions/estadosActions";
import { estadoEditSchema, EstadoEditFormData } from "@/schemas/estadosSchema";
import { IGetEstadoResponse } from "@/interfaces/estadosInterface";

interface EditEstadoModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  estado: IGetEstadoResponse;
  onSuccess: () => void;
}

export function EditEstadoModal({
  isOpen,
  onOpenChange,
  estado,
  onSuccess,
}: EditEstadoModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<EstadoEditFormData>({
    resolver: zodResolver(estadoEditSchema),
    defaultValues: {
      nombreEstado: estado.nombreEstado,
      abreviatura: estado.abreviatura,
      activo: estado.activo,
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        nombreEstado: estado.nombreEstado,
        abreviatura: estado.abreviatura,
        activo: estado.activo,
      });
    }
  }, [isOpen, estado, form]);

  async function onSubmit(data: EstadoEditFormData) {
    setIsLoading(true);
    try {
      const result = await updateEstado(estado.idEstado, data);

      if (result.error) {
        toast({
          variant: "destructive",
          title: "❌ Error",
          description: result.message,
        });
        return;
      }

      toast({
        title: "✅ Éxito",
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
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle>Editar Estado</DialogTitle>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                <X className="h-4 w-4" />
                Cancelar
              </Button>
              <Button 
                type="submit" 
                disabled={isLoading}
                size="sm"
                form="edit-estado-form"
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
          <form id="edit-estado-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="nombreEstado"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Estado</FormLabel>
                  <FormControl>
                    <Input placeholder="Nayarit" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="bg-gray-50 p-3 rounded-lg border">
              <p className="text-sm font-medium text-gray-700">Clave del Estado</p>
              <p className="text-sm text-gray-600 mt-1">{estado.claveEstado}</p>
              <p className="text-xs text-gray-500 mt-2">La clave no puede ser modificada</p>
            </div>
            <FormField
              control={form.control}
              name="abreviatura"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Abreviatura</FormLabel>
                  <FormControl>
                    <Input placeholder="NAY" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="activo"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <FormLabel className="cursor-pointer">Estado Activo</FormLabel>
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
