"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import type { UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";

import { createCanalRegistro } from "@/actions/canalesRegistroActions";
import { canalRegistroSchema, CanalRegistroFormData } from "@/schemas/infracciones/canalesRegistroSchema";

interface CreateCanalModalProps {
  onSuccess: () => void;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CreateCanalModal({ onSuccess, isOpen: controlledIsOpen, onOpenChange: controlledOnOpenChange }: CreateCanalModalProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const setIsOpen = (open: boolean) => {
    if (controlledOnOpenChange) controlledOnOpenChange(open);
    else setInternalIsOpen(open);
  };

  const form = useForm({
    resolver: zodResolver(canalRegistroSchema),
    defaultValues: {
      codigo: "",
      nombre: "",
      descripcion: "",
      tipoCanal: "web",
      requiereSincronizacion: false,
      activo: true,
    },
  }) as UseFormReturn<CanalRegistroFormData>;

  async function onSubmit(data: CanalRegistroFormData) {
    setIsLoading(true);
    try {
      const res = await createCanalRegistro(data);
      if (res.error) {
        toast({ variant: 'destructive', title: 'Error', description: res.message });
        return;
      }

      toast({ title: 'Éxito', description: res.message });
      form.reset();
      setIsOpen(false);
      onSuccess();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {!controlledOnOpenChange && (
        <DialogTrigger asChild>
          <Button className="gap-2"><Plus className="h-4 w-4" />Nuevo Canal</Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Crear Canal de Registro</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid sm:grid-cols-2 gap-4">
            <FormField control={form.control} name="codigo" render={({ field }) => (
              <FormItem>
                <FormLabel>Código</FormLabel>
                <FormControl>
                  <Input placeholder="Ingrese el código" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="nombre" render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre</FormLabel>
                <FormControl>
                  <Input placeholder="Ingrese el nombre" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="descripcion" render={({ field }) => (
              <FormItem>
                <FormLabel>Descripción</FormLabel>
                <FormControl>
                  <Input placeholder="Ingrese la descripción" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="tipoCanal" render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo</FormLabel>
                <FormControl>
                  <Input placeholder="Ingrese el tipo" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="activo" render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 w-full">
                <FormLabel className="cursor-pointer">Activo</FormLabel>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )} />
            <FormField control={form.control} name="requiereSincronizacion" render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 w-full">
                <FormLabel className="cursor-pointer">Requiere Sincronización</FormLabel>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )} />

            <div className="flex gap-2 justify-end sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)} disabled={isLoading}>Cancelar</Button>
              <Button type="submit" disabled={isLoading}>{isLoading ? 'Creando...' : 'Crear'}</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default CreateCanalModal;
