"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { createArticuloLey } from "@/actions/articulosLeyIngresosActions";
import { articuloLeyIngresosSchema, ArticuloLeyIngresosFormData } from "@/schemas/articulosLeyIngresosSchema";
import { IGetLeyIngresosResponse } from "@/interfaces/leyIngresosInterfaces";

interface CreateArticuloLeyModalProps {
  onSuccess: () => void;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  leyesIngresos: IGetLeyIngresosResponse[];
}

export function CreateArticuloLeyModal({ 
  onSuccess,
  isOpen: controlledIsOpen,
  onOpenChange: controlledOnOpenChange,
  leyesIngresos,
}: CreateArticuloLeyModalProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const setIsOpen = (open: boolean) => {
    if (controlledOnOpenChange) {
      controlledOnOpenChange(open);
    } else {
      setInternalIsOpen(open);
    }
  };

  const form = useForm<ArticuloLeyIngresosFormData>({
    resolver: zodResolver(articuloLeyIngresosSchema),
    defaultValues: {
      idLeyIngresos: 0,
      numeroArticulo: "",
      fraccion: "",
      inciso: "",
      parrafo: "",
      titulo: "",
      textoCompleto: "",
      activo: true,
    },
  });

  async function onSubmit(data: ArticuloLeyIngresosFormData) {
    setIsLoading(true);
    try {
      const result = await createArticuloLey(data);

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

      form.reset();
      setIsOpen(false);
      onSuccess();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Crear Nuevo Artículo de Ley</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="idLeyIngresos"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ley de Ingresos *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={String(field.value)}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona una ley de ingresos" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {leyesIngresos.map((ley) => (
                        <SelectItem key={ley.idLeyIngresos} value={String(ley.idLeyIngresos)}>
                          {ley.numeroLey} ({ley.anioVigencia})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="numeroArticulo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número de Artículo</FormLabel>
                    <FormControl>
                      <Input placeholder="Ingrese el número de artículo" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fraccion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fracción</FormLabel>
                    <FormControl>
                      <Input placeholder="Ingrese la fracción" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="inciso"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Inciso</FormLabel>
                    <FormControl>
                      <Input placeholder="Ingrese el inciso" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="parrafo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Párrafo</FormLabel>
                    <FormControl>
                      <Input placeholder="Ingrese el párrafo" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="titulo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título</FormLabel>
                  <FormControl>
                    <Input placeholder="Ingrese el título" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="textoCompleto"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Texto Completo</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Ingrese el texto completo del artículo" 
                      className="min-h-24"
                      {...field} 
                    />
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
                  <FormLabel className="cursor-pointer">Artículo Activo</FormLabel>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="flex gap-2 justify-end pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading} variant={"save"}>
                {isLoading ? "Creando..." : "Crear"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
