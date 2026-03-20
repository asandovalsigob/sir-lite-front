"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Save } from "lucide-react";
import { z } from "zod";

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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

import { createPago } from "@/actions/pagosActions";
import { createPagoSchema } from "@/schemas/pagoSchema";
import { IGetMetodoPagoResponse } from "@/interfaces/infracciones/metodosPagoInterface";
import { IGetCajaResponse } from "@/interfaces/infracciones/cajasInterface";
import { IGetTerminalResponse } from "@/interfaces/terminalesInterface";
import { IGetTipoAdeudoResponse } from "@/interfaces/tiposAdeudoInterfaces";
import { Contribuyente } from "@/actions/contribuyenteActions";
import { useSession } from "next-auth/react";

interface CreatePagoModalProps {
  onSuccess: () => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  metodosPago: IGetMetodoPagoResponse[];
  cajas: IGetCajaResponse[];
  terminales: IGetTerminalResponse[];
  contribuyentes: Contribuyente[];
  tiposAdeudo: IGetTipoAdeudoResponse[];
}

export function CreatePagoModal({ 
  onSuccess,
  isOpen,
  onOpenChange,
  metodosPago,
  cajas,
  terminales,
  contribuyentes,
  tiposAdeudo,
}: CreatePagoModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { data: session } = useSession();

  // Funciones para formatear moneda
  const formatCurrency = (value: number): string => {
    return '$' + new Intl.NumberFormat('es-MX', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const form = useForm({
    resolver: zodResolver(createPagoSchema),
    defaultValues: {
      folioPago: "",
      idMetodoPago: undefined as unknown as number,
      idCaja: undefined as unknown as number,
      idTerminal: undefined as unknown as number,
      idContribuyente: undefined as unknown as number,
      idTipoAdeudo: undefined as unknown as number,
      subtotal: 0,
      descuentos: 0,
      recargos: 0,
      total: 0,
      fechaPago: new Date().toISOString().slice(0, 16),
      referenciaPago: "",
      claveCobro: "",
      observaciones: "",
      estadoPago: "procesado",
    },
  });

  // Watch para calcular el total automáticamente
  const subtotal = form.watch("subtotal");
  const descuentos = form.watch("descuentos");
  const recargos = form.watch("recargos");

  useEffect(() => {
    const calculatedTotal = subtotal - descuentos + recargos;
    form.setValue("total", calculatedTotal);
  }, [subtotal, descuentos, recargos, form]);

  async function onSubmit(data: z.infer<typeof createPagoSchema>) {
    setIsLoading(true);
    try {
      const result = await createPago({
        ...data,
        detalleRespuestaPago: data.detalleRespuestaPago || {},
        idUsuarioCajero: session?.user?.id_user ? Number(session.user.id_user) : undefined,
      });

      if (result.error) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      form.reset();
      onOpenChange(false);
      onSuccess();
    } finally {
      setIsLoading(false);
    }
  }

  function handleCancel() {
    form.reset();
    onOpenChange(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <DialogTitle>Crear Nuevo Pago</DialogTitle>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCancel}
              disabled={isLoading}
            >
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
            <Button 
              type="submit" 
              size="sm"
              variant={'save'}
              onClick={form.handleSubmit(onSubmit)}
              disabled={isLoading}
            >
              <Save className="h-4 w-4 mr-2" />
              {isLoading ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="folioPago"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Folio de Pago</FormLabel>
                    <FormControl>
                      <Input placeholder="PAG-2025-001234" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fechaPago"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha de Pago</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="idMetodoPago"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Método de Pago</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value ? field.value.toString() : undefined}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Seleccione método" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {metodosPago.map((metodo) => (
                          <SelectItem key={metodo.idMetodoPago} value={metodo.idMetodoPago.toString()}>
                            {metodo.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="idCaja"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Caja</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value ? field.value.toString() : undefined}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Seleccione caja" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {cajas.map((caja) => (
                          <SelectItem key={caja.idCaja} value={caja.idCaja.toString()}>
                            {caja.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="idTerminal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Terminal</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value ? field.value.toString() : undefined}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Seleccione terminal" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {terminales.map((terminal) => (
                          <SelectItem key={terminal.idTerminal} value={terminal.idTerminal.toString()}>
                            {terminal.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="idContribuyente"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contribuyente</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value ? field.value.toString() : undefined}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Seleccione contribuyente" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {contribuyentes.map((contrib) => (
                          <SelectItem key={contrib.idContribuyente} value={String(contrib.idContribuyente)}>
                            {contrib.nombre} {contrib.apellidoPaterno}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="idTipoAdeudo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Adeudo</FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(parseInt(value))}
                    value={field.value ? field.value.toString() : undefined}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Seleccione tipo de adeudo" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {tiposAdeudo.map((tipo) => (
                        <SelectItem key={tipo.idTipoAdeudo} value={tipo.idTipoAdeudo.toString()}>
                          {tipo.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-4 gap-4">
              <FormField
                control={form.control}
                name="subtotal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subtotal</FormLabel>
                    <FormControl>
                      <Input 
                        type="text"
                        placeholder="$0.00" 
                        value={formatCurrency(field.value)}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, '');
                          if (value === '') {
                            field.onChange(0);
                          } else {
                            const numericValue = parseInt(value, 10) / 100;
                            field.onChange(numericValue);
                          }
                        }}
                        className="text-right"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="descuentos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descuentos</FormLabel>
                    <FormControl>
                      <Input 
                        type="text"
                        placeholder="$0.00" 
                        value={formatCurrency(field.value)}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, '');
                          if (value === '') {
                            field.onChange(0);
                          } else {
                            const numericValue = parseInt(value, 10) / 100;
                            field.onChange(numericValue);
                          }
                        }}
                        className="text-right"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="recargos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recargos</FormLabel>
                    <FormControl>
                      <Input 
                        type="text"
                        placeholder="$0.00" 
                        value={formatCurrency(field.value)}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, '');
                          if (value === '') {
                            field.onChange(0);
                          } else {
                            const numericValue = parseInt(value, 10) / 100;
                            field.onChange(numericValue);
                          }
                        }}
                        className="text-right"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="total"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total</FormLabel>
                    <FormControl>
                      <Input 
                        type="text"
                        placeholder="$0.00" 
                        value={formatCurrency(field.value)}
                        disabled
                        className="text-right bg-gray-50 font-semibold"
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
                name="referenciaPago"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Referencia de Pago</FormLabel>
                    <FormControl>
                      <Input placeholder="REF-ABC123" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="claveCobro"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Clave de Cobro</FormLabel>
                    <FormControl>
                      <Input placeholder="COBRO-XYZ789" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="observaciones"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observaciones</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Observaciones del pago..."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
