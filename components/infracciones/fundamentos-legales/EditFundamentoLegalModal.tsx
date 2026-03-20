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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";

import { updateFundamentoLegal } from "@/actions/fundamentosLegalesActions";
import { fundamentoLegalEditSchema, FundamentoLegalEditFormData } from "@/schemas/fundamentosLegalesSchema";
import { IGetFundamentoLegalResponse } from "@/interfaces/fundamentosLegalesInterfaces";

interface EditFundamentoLegalModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  fundamento: IGetFundamentoLegalResponse;
  onSuccess: () => void;
}

export function EditFundamentoLegalModal({
  isOpen,
  onOpenChange,
  fundamento,
  onSuccess,
}: EditFundamentoLegalModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FundamentoLegalEditFormData>({
    resolver: zodResolver(fundamentoLegalEditSchema),
    defaultValues: {
      codigo: fundamento.codigo,
      nombre: fundamento.nombre,
      descripcion: fundamento.descripcion,
      articuloCompleto: fundamento.articuloCompleto,
      tipoFundamento: fundamento.tipoFundamento,
      activo: fundamento.activo,
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        codigo: fundamento.codigo,
        nombre: fundamento.nombre,
        descripcion: fundamento.descripcion,
        articuloCompleto: fundamento.articuloCompleto,
        tipoFundamento: fundamento.tipoFundamento,
        activo: fundamento.activo,
      });
    }
  }, [isOpen, fundamento, form]);

  async function onSubmit(data: FundamentoLegalEditFormData) {
    setIsLoading(true);
    try {
      const result = await updateFundamentoLegal(fundamento.idFundamento, data);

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
            <DialogTitle>Editar Fundamento Legal</DialogTitle>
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
                form="edit-fundamento-form"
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
          <form id="edit-fundamento-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="codigo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Código *</FormLabel>
                  <FormControl>
                    <Input placeholder="ART-15-FRAC-I" {...field} />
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
                  <FormLabel>Nombre *</FormLabel>
                  <FormControl>
                    <Input placeholder="Estacionarse en lugar prohibido" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="tipoFundamento"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Fundamento *</FormLabel>
                  <FormControl>
                    <Input placeholder="Reglamento de Tránsito" {...field} />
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
                  <FormLabel>Descripción *</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Prohibido estacionarse en zona de carga y descarga" 
                      className="min-h-20"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="articuloCompleto"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Artículo Completo *</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Artículo 15, Fracción I del Reglamento de Tránsito" 
                      className="min-h-20"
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
                  <FormLabel className="cursor-pointer">Fundamento Activo</FormLabel>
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
