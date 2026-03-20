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

import { updateLeyIngresos } from "@/actions/leyIngresosActions";
import { leyIngresosEditSchema, LeyIngresosEditFormData } from "@/schemas/leyIngresosSchema";
import { IGetLeyIngresosResponse } from "@/interfaces/leyIngresosInterfaces";
import { useSession } from "next-auth/react";

interface EditLeyIngresosModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  leyIngresos: IGetLeyIngresosResponse;
  onSuccess: () => void;
}

export function EditLeyIngresosModal({
  isOpen,
  onOpenChange,
  leyIngresos,
  onSuccess,
}: EditLeyIngresosModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { data: session } = useSession();

  // Validar que el input sea un número válido
  const isValidNumber = (value: string): boolean => {
    return /^\d+(\.\d{0,2})?$/.test(value) || value === '';
  };

  const form = useForm<LeyIngresosEditFormData>({
    resolver: zodResolver(leyIngresosEditSchema),
    defaultValues: {
      anioVigencia: leyIngresos.anioVigencia,
      numeroLey: leyIngresos.numeroLey,
      fechaAprobacion: leyIngresos.fechaAprobacion.split('T')[0],
      fechaPublicacion: leyIngresos.fechaPublicacion.split('T')[0],
      fechaInicioVigencia: leyIngresos.fechaInicioVigencia.split('T')[0],
      fechaFinVigencia: leyIngresos.fechaFinVigencia.split('T')[0],
      numeroGacetaMunicipal: leyIngresos.numeroGacetaMunicipal,
      numeroSesionCabildo: leyIngresos.numeroSesionCabildo,
      numeroActaCabildo: leyIngresos.numeroActaCabildo,
      esVigente: leyIngresos.esVigente,
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        anioVigencia: leyIngresos.anioVigencia,
        numeroLey: leyIngresos.numeroLey,
        fechaAprobacion: leyIngresos.fechaAprobacion.split('T')[0],
        fechaPublicacion: leyIngresos.fechaPublicacion.split('T')[0],
        fechaInicioVigencia: leyIngresos.fechaInicioVigencia.split('T')[0],
        fechaFinVigencia: leyIngresos.fechaFinVigencia.split('T')[0],
        numeroGacetaMunicipal: leyIngresos.numeroGacetaMunicipal,
        numeroSesionCabildo: leyIngresos.numeroSesionCabildo,
        numeroActaCabildo: leyIngresos.numeroActaCabildo,
        esVigente: leyIngresos.esVigente,
      });
    }
  }, [isOpen, leyIngresos, form]);

  async function onSubmit(data: LeyIngresosEditFormData) {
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
      const result = await updateLeyIngresos(String(leyIngresos.idLeyIngresos), {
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
            <DialogTitle>Editar Ley de Ingresos</DialogTitle>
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
                form="edit-ley-ingresos-form"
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
          <form id="edit-ley-ingresos-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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

          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
