"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";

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

import { createYarda } from "@/actions/yardasActions";
import { createYardaSchema, CreateYardaFormData } from "@/schemas/yardasSchema";
import { useSession } from "next-auth/react";

interface CreateYardaModalProps {
  onSuccess: () => void;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CreateYardaModal({
  onSuccess,
  isOpen: controlledIsOpen,
  onOpenChange: controlledOnOpenChange,
}: CreateYardaModalProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { data: session } = useSession();

  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const setIsOpen = (open: boolean) => {
    if (controlledOnOpenChange) {
      controlledOnOpenChange(open);
    } else {
      setInternalIsOpen(open);
    }
  };

  const form = useForm<CreateYardaFormData>({
    resolver: zodResolver(createYardaSchema),
    mode: "onBlur",
    defaultValues: {
      nombre: "",
      direccion: "",
      telefono: "",
      encargado: "",
      capacidadMaxima: 0,
      tarifaDiaria: 0,
      activo: true,
    },
  });

  async function onSubmit(data: CreateYardaFormData) {
    setIsLoading(true);
    try {
      const result = await createYarda({
        ...data,
        idUsuarioCreacion: session?.user?.id_user || 1,
      });

      if (result.error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: result.message,
        });
        return;
      }

      toast({
        title: "✅ Éxito",
        description: result.message,
      });

      form.reset();
      setIsOpen(false);
      onSuccess();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pr-0">
          <DialogTitle>Crear Nuevo Corralón</DialogTitle>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsOpen(false)}
              disabled={isLoading}
            >
              <X className="h-4 w-4" />
            </Button>
            <Button
              type="submit"
              form="create-yarda-form"
              variant="save"
              size="sm"
              disabled={isLoading}
            >
              {isLoading ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </DialogHeader>
        <Form {...form}>
          <form 
            id="create-yarda-form"
            onSubmit={form.handleSubmit(onSubmit)} 
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="nombre"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Corralón</FormLabel>
                  <FormControl>
                    <Input placeholder="Ingrese el nombre del corralón" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="direccion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dirección</FormLabel>
                  <FormControl>
                    <Input placeholder="Ingrese la dirección" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="telefono"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teléfono</FormLabel>
                    <FormControl>
                      <Input placeholder="Ingrese el teléfono" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="encargado"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Encargado</FormLabel>
                    <FormControl>
                      <Input placeholder="Ingrese el nombre del encargado" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="capacidadMaxima"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Capacidad Máxima</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="Ingrese la capacidad máxima"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="tarifaDiaria"
                render={({ field }) => {
                  const numValue = typeof field.value === 'number' ? field.value : parseFloat(String(field.value || 0));
                  return (
                    <FormItem>
                      <FormLabel>Tarifa Diaria ($)</FormLabel>
                      <FormControl>
                        <Input 
                          type="text" 
                          inputMode="decimal"
                          placeholder="0.00"
                          className="text-right"
                          value={numValue ? `$${numValue.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : '$0.00'}
                          onChange={(e) => {
                            const value = e.target.value.replace(/[^0-9]/g, '');
                            const numericValue = value ? parseFloat(value) / 100 : 0;
                            field.onChange(numericValue);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
            </div>
            <FormField
              control={form.control}
              name="activo"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <FormLabel className="cursor-pointer">Corralón Activo</FormLabel>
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
