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
import { useToast } from "@/components/ui/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { updateArticuloLey } from "@/actions/articulosLeyIngresosActions";
import { articuloLeyIngresosEditSchema, ArticuloLeyIngresosEditFormData } from "@/schemas/articulosLeyIngresosSchema";
import { IGetArticuloLeyResponse } from "@/interfaces/articulosLeyIngresosInterfaces";
import { IGetLeyIngresosResponse } from "@/interfaces/leyIngresosInterfaces";

interface EditArticuloLeyModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  articulo: IGetArticuloLeyResponse;
  onSuccess: () => void;
  leyesIngresos: IGetLeyIngresosResponse[];
}

export function EditArticuloLeyModal({
  isOpen,
  onOpenChange,
  articulo,
  onSuccess,
  leyesIngresos,
}: EditArticuloLeyModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<ArticuloLeyIngresosEditFormData>({
    resolver: zodResolver(articuloLeyIngresosEditSchema),
    defaultValues: {
      idLeyIngresos: articulo.idLeyIngresos,
      numeroArticulo: articulo.numeroArticulo,
      fraccion: articulo.fraccion,
      inciso: articulo.inciso,
      parrafo: articulo.parrafo,
      titulo: articulo.titulo,
      textoCompleto: articulo.textoCompleto,
      activo: articulo.activo,
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        idLeyIngresos: articulo.idLeyIngresos,
        numeroArticulo: articulo.numeroArticulo,
        fraccion: articulo.fraccion,
        inciso: articulo.inciso,
        parrafo: articulo.parrafo,
        titulo: articulo.titulo,
        textoCompleto: articulo.textoCompleto,
        activo: articulo.activo,
      });
    }
  }, [isOpen, articulo, form]);

  async function onSubmit(data: ArticuloLeyIngresosEditFormData) {
    setIsLoading(true);
    try {
      const result = await updateArticuloLey(articulo.idArticuloLey, data);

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
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle>Editar Artículo de Ley</DialogTitle>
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
                form="edit-articulo-ley-form"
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
          <form id="edit-articulo-ley-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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

          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
