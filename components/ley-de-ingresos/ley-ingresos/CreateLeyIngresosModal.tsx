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

import { createLeyIngresos } from "@/actions/leyIngresosActions";
import { leyIngresosSchema, LeyIngresosFormData } from "@/schemas/leyIngresosSchema";
import { useSession } from "next-auth/react";

interface CreateLeyIngresosModalProps {
  onSuccess: () => void;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CreateLeyIngresosModal({ 
  onSuccess,
  isOpen: controlledIsOpen,
  onOpenChange: controlledOnOpenChange,
}: CreateLeyIngresosModalProps) {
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

  // Validar que el input sea un número válido
  const isValidNumber = (value: string): boolean => {
    return /^\d+(\.\d{0,2})?$/.test(value) || value === '';
  };

  const form = useForm<LeyIngresosFormData>({
    resolver: zodResolver(leyIngresosSchema),
    defaultValues: {
      anioVigencia: new Date().getFullYear(),
      numeroLey: "",
      fechaAprobacion: "",
      fechaPublicacion: "",
      fechaInicioVigencia: "",
      fechaFinVigencia: "",
      numeroGacetaMunicipal: "",
      numeroSesionCabildo: "",
      numeroActaCabildo: "",
      esVigente: false,
    },
  });

  async function onSubmit(data: LeyIngresosFormData) {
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
      const result = await createLeyIngresos({
        ...data,
        idUsuarioCreacion: session.user.id_user,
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
          <DialogTitle>Crear Nueva Ley de Ingresos</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="anioVigencia"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Año de Vigencia</FormLabel>
                    <FormControl>
                      <Input 
                        type="text" 
                        placeholder="2025 (solo números)" 
                        {...field}
                        onChange={(e) => {
                          if (isValidNumber(e.target.value)) {
                            field.onChange(e.target.value ? parseInt(e.target.value) : 0);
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
                name="numeroLey"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número de Ley</FormLabel>
                    <FormControl>
                      <Input placeholder="LEY-2025-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="fechaAprobacion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha de Aprobación</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fechaPublicacion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha de Publicación</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="fechaInicioVigencia"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha de Inicio de Vigencia</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fechaFinVigencia"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha de Fin de Vigencia</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="numeroGacetaMunicipal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>No. Gaceta Municipal</FormLabel>
                    <FormControl>
                      <Input placeholder="GM-2024-045" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="numeroSesionCabildo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>No. Sesión Cabildo</FormLabel>
                    <FormControl>
                      <Input placeholder="SC-2024-12" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="numeroActaCabildo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>No. Acta Cabildo</FormLabel>
                  <FormControl>
                    <Input placeholder="AC-2024-067" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="esVigente"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <FormLabel className="cursor-pointer">Es Vigente</FormLabel>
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
                variant="save"
                onClick={() => setIsOpen(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Creando..." : "Crear"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
