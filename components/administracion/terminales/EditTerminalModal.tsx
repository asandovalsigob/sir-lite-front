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
import { Textarea } from "@/components/ui/textarea";

import { updateTerminal } from "@/actions/terminalesActions";
import { terminalEditSchema, TerminalEditFormData } from "@/schemas/terminalesSchema";
import { IGetTerminalResponse } from "@/interfaces/terminalesInterface";

interface EditTerminalModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  terminal: IGetTerminalResponse;
  onSuccess: () => void;
}

export function EditTerminalModal({
  isOpen,
  onOpenChange,
  terminal,
  onSuccess,
}: EditTerminalModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<TerminalEditFormData>({
    resolver: zodResolver(terminalEditSchema),
    defaultValues: {
      codigo: terminal.codigo,
      nombre: terminal.nombre,
      descripcion: terminal.descripcion,
      tipoTerminal: terminal.tipoTerminal,
      numeroSerie: terminal.numeroSerie,
      macAddress: terminal.macAddress,
      ipAsignada: terminal.ipAsignada,
      ubicacionFisica: terminal.ubicacionFisica,
      activa: terminal.activa,
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        codigo: terminal.codigo,
        nombre: terminal.nombre,
        descripcion: terminal.descripcion,
        tipoTerminal: terminal.tipoTerminal,
        numeroSerie: terminal.numeroSerie,
        macAddress: terminal.macAddress,
        ipAsignada: terminal.ipAsignada,
        ubicacionFisica: terminal.ubicacionFisica,
        activa: terminal.activa,
      });
    }
  }, [isOpen, terminal, form]);

  async function onSubmit(data: TerminalEditFormData) {
    setIsLoading(true);
    try {
      const result = await updateTerminal(terminal.idTerminal, data);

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
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle>Editar Terminal</DialogTitle>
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
                form="edit-terminal-form"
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
          <form id="edit-terminal-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="codigo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Código</FormLabel>
                    <FormControl>
                      <Input placeholder="TERM-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="tipoTerminal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Terminal</FormLabel>
                    <FormControl>
                      <Input placeholder="POS" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="nombre"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input placeholder="Terminal Principal Oficina" {...field} />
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
                    <Textarea placeholder="Terminal principal para registro de infracciones" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="numeroSerie"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número de Serie</FormLabel>
                    <FormControl>
                      <Input placeholder="SN123456789" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="macAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dirección MAC</FormLabel>
                    <FormControl>
                      <Input placeholder="AA:BB:CC:DD:EE:FF" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="ipAsignada"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>IP Asignada</FormLabel>
                    <FormControl>
                      <Input placeholder="192.168.1.100" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ubicacionFisica"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ubicación Física</FormLabel>
                    <FormControl>
                      <Input placeholder="Oficina Principal - Piso 1" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="activa"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <FormLabel className="cursor-pointer">Terminal Activa</FormLabel>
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
