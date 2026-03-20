"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import type { UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";

import { updateCanalRegistro } from "@/actions/canalesRegistroActions";
import { canalRegistroEditSchema } from "@/schemas/infracciones/canalesRegistroSchema";
import { IGetCanalRegistroResponse } from "@/interfaces/canalesRegistroInterface";

interface Props {
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  canal: IGetCanalRegistroResponse;
  onSuccess: () => void;
}

export function EditCanalModal({ isOpen: controlledIsOpen, onOpenChange: controlledOnOpenChange, canal, onSuccess }: Props) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const setIsOpen = (open: boolean) => {
    if (controlledOnOpenChange) controlledOnOpenChange(open);
    else setInternalIsOpen(open);
  };

  const form = useForm({
    resolver: zodResolver(canalRegistroEditSchema),
    defaultValues: {
      codigo: canal.codigo,
      nombre: canal.nombre,
      descripcion: canal.descripcion,
      tipoCanal: canal.tipoCanal,
      requiereSincronizacion: canal.requiereSincronizacion,
      activo: canal.activo,
    },
  }) as UseFormReturn<import("@/schemas/infracciones/canalesRegistroSchema").CanalRegistroEditFormData>;

  async function onSubmit(data: import("@/schemas/infracciones/canalesRegistroSchema").CanalRegistroEditFormData) {
    setIsLoading(true);
    try {
      const res = await updateCanalRegistro(canal.idCanalRegistro, data);
      if (res.error) {
        toast({ variant: 'destructive', title: 'Error', description: res.message });
        return;
      }
      toast({ title: 'Éxito', description: res.message });
      setIsOpen(false);
      onSuccess();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle>Editar Canal</DialogTitle>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button 
                type="submit"
                disabled={isLoading}
                variant="save"
                form="edit-canal-form"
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
          <form id="edit-canal-form" onSubmit={form.handleSubmit(onSubmit)} className="gap-4 grid sm:grid-cols-2 ">
            <FormField control={form.control} name="codigo" render={({ field }) => (
              <FormItem>
                <FormLabel>Código</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="nombre" render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="descripcion" render={({ field }) => (
              <FormItem>
                <FormLabel>Descripción</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="tipoCanal" render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Ingrese el tipo" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="requiereSincronizacion" render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                <FormLabel className="cursor-pointer">Requiere Sincronización</FormLabel>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )} />

            <FormField control={form.control} name="activo" render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                <FormLabel className="cursor-pointer">Activo</FormLabel>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )} />

          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default EditCanalModal;
