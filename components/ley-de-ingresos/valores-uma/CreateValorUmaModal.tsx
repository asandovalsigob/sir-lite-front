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
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { DollarSign } from "lucide-react";

import { createValorUma } from "@/actions/valoresUmaActions";
import { valorUmaSchema, ValorUmaFormData } from "@/schemas/valoresUmaSchema";
import { useSession } from "next-auth/react";

interface CreateValorUmaModalProps {
  onSuccess: () => void;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CreateValorUmaModal({
  onSuccess,
  isOpen: controlledIsOpen,
  onOpenChange: controlledOnOpenChange,
}: CreateValorUmaModalProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { data: session } = useSession();
  console.log("🚀 ~ CreateValorUmaModal ~ session:", session?.user?.id_user)

  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const setIsOpen = (open: boolean) => {
    if (controlledOnOpenChange) {
      controlledOnOpenChange(open);
    } else {
      setInternalIsOpen(open);
    }
  };

  // Validar que el input sea un número válido
  const isValidNumber = (value: string): boolean => {
    return /^\d+(\.\d{0,2})?$/.test(value) || value === '';
  };

  const form = useForm<ValorUmaFormData>({
    resolver: zodResolver(valorUmaSchema),
    defaultValues: {
      anio: new Date().getFullYear(),
      valorDiario: 0,
      valorMensual: 0,
      valorAnual: 0,
      fechaVigencia: new Date().toISOString().split('T')[0],
      esVigente: true,
      diarioOficial: "",
      fechaPublicacionDOF: new Date().toISOString().split('T')[0],
    },
  });

  // Watch valorDiario to calculate mensual and anual
  const valorDiario = form.watch("valorDiario");

  useEffect(() => {
    if (valorDiario && typeof valorDiario === 'number' && valorDiario > 0) {
      const mensual = valorDiario * 30.44; // Average days per month
      const anual = valorDiario * 365;

      form.setValue("valorMensual", Math.round(mensual * 100) / 100);
      form.setValue("valorAnual", Math.round(anual * 100) / 100);
    }
  }, [valorDiario, form]);

  async function onSubmit(data: ValorUmaFormData) {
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
      // Convertir fechas a ISO DateTime si son strings de fecha
      const processedData = {
        ...data,
        fechaVigencia: new Date(data.fechaVigencia).toISOString(),
        fechaPublicacionDOF: new Date(data.fechaPublicacionDOF).toISOString(),
        idUsuarioCreacion: session.user.id_user,
      };

      const result = await createValorUma(processedData);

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
          <div className="flex items-center justify-between w-full">
            <DialogTitle>Crear Nuevo Valor UMA</DialogTitle>
            <div className="flex gap-2">
              <Button
                type="button"
                onClick={() => setIsOpen(false)}
                disabled={isLoading}
                variant="outline"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                variant="save"
                form="form-uma"
              >
                {isLoading ? "Creando..." : "Crear Valor UMA"}
              </Button>
            </div>
          </div>
        </DialogHeader>
        <Form {...form}>
          <form id="form-uma" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <Alert>
              <DollarSign className="h-4 w-4" />
              <AlertDescription>
                Ingresa el valor diario. Los valores mensual y anual se calcularán automáticamente.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="anio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Año *</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="2025 (solo números)"
                        {...field}
                        onChange={(e) => {
                          if (isValidNumber(e.target.value)) {
                            field.onChange(e.target.value ? parseInt(e.target.value) : new Date().getFullYear());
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
                name="valorDiario"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Valor Diario (MXN) *</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Ingrese el valor diario"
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

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="fechaVigencia"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha de Vigencia *</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="fechaPublicacionDOF"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha Publicación DOF *</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
            {/* Botones eliminados del footer */}
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
