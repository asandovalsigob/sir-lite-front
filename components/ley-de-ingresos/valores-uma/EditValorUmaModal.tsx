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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { DollarSign, Loader2 } from "lucide-react";

import { updateValorUma } from "@/actions/valoresUmaActions";
import { valorUmaEditSchema, ValorUmaEditFormData } from "@/schemas/valoresUmaSchema";
import { IGetValorUmaResponse } from "@/interfaces/valoresUmaInterfaces";
import { useSession } from "next-auth/react";

interface EditValorUmaModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  valor: IGetValorUmaResponse;
  onSuccess: () => void;
}

export function EditValorUmaModal({
  isOpen,
  onOpenChange,
  valor,
  onSuccess,
}: EditValorUmaModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { data: session } = useSession();

  // Validar que el input sea un número válido
  const isValidNumber = (value: string): boolean => {
    return /^\d+(\.\d{0,2})?$/.test(value) || value === '';
  };

  const form = useForm<ValorUmaEditFormData>({
    resolver: zodResolver(valorUmaEditSchema),
    defaultValues: {
      valorDiario: parseFloat(String(valor.valorDiario)),
      valorMensual: parseFloat(String(valor.valorMensual)),
      valorAnual: parseFloat(String(valor.valorAnual)),
      diarioOficial: valor.diarioOficial,
      esVigente: valor.esVigente,
    },
  });

  const valorDiario = form.watch("valorDiario");

  // Auto-calculate monthly and annual when daily changes
  useEffect(() => {
    if (valorDiario && typeof valorDiario === 'number' && valorDiario > 0) {
      const mensual = valorDiario * 30.44;
      const anual = valorDiario * 365;
      
      form.setValue("valorMensual", Math.round(mensual * 100) / 100);
      form.setValue("valorAnual", Math.round(anual * 100) / 100);
    }
  }, [valorDiario, form]);

  useEffect(() => {
    if (isOpen) {
      form.reset({
        valorDiario: parseFloat(String(valor.valorDiario)),
        valorMensual: parseFloat(String(valor.valorMensual)),
        valorAnual: parseFloat(String(valor.valorAnual)),
        diarioOficial: valor.diarioOficial,
        esVigente: valor.esVigente,
      });
    }
  }, [isOpen, valor, form]);

  async function onSubmit(data: ValorUmaEditFormData) {
    if (!session?.user?.id_user) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo obtener la información del usuario",
      });
      return;
    }

    setIsLoading(true);
    try {
      const result = await updateValorUma(String(valor.idValorUma), {
        ...data,
        idUsuarioUltimaActualizacion: session.user.id_user,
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
            <DialogTitle>Editar Valor UMA - Año {valor.anio}</DialogTitle>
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
                form="edit-valor-uma-form"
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
          <form id="edit-valor-uma-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <Alert>
              <DollarSign className="h-4 w-4" />
              <AlertDescription>
                Actualiza los valores. Los valores mensual y anual se recalcularán automáticamente.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="valorDiario"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Valor Diario * (USD)</FormLabel>
                    <FormControl>
                      <Input 
                        type="text" 
                        placeholder="128.57" 
                        className="text-right font-mono"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) => {
                          if (isValidNumber(e.target.value)) {
                            field.onChange(e.target.value ? parseFloat(e.target.value) : 0);
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="diarioOficial"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Diario Oficial (DOF) *</FormLabel>
                    <FormControl>
                      <Input placeholder="DOF 15/01/2025" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="valorMensual"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Valor Mensual (Calculado)</FormLabel>
                    <FormControl>
                      <Input 
                        type="text" 
                        placeholder="0.00" 
                        className="text-right font-mono"
                        disabled
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="valorAnual"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Valor Anual (Calculado)</FormLabel>
                    <FormControl>
                      <Input 
                        type="text" 
                        placeholder="0.00" 
                        className="text-right font-mono"
                        disabled
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="esVigente"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel>Estado Vigente</FormLabel>
                  </div>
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
