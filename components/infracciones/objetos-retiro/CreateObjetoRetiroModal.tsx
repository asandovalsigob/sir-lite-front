"use client";

import { useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createObjetoRetiroSchema, CreateObjetoRetiroFormData } from "@/schemas/objetoRetiroSchema";
import { createObjetoRetiro } from "@/actions/objetoRetiroActions";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Package } from "lucide-react";

interface CreateObjetoRetiroModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

/**
 * Modal para crear un nuevo objeto de retiro
 * Implementa validación con Zod y React Hook Form
 * Evita re-renders innecesarios con useCallback
 */
export function CreateObjetoRetiroModal({
  isOpen,
  onOpenChange,
  onSuccess,
}: CreateObjetoRetiroModalProps) {

  const form = useForm<CreateObjetoRetiroFormData>({
    resolver: zodResolver(createObjetoRetiroSchema),
    mode: "onBlur",
    defaultValues: {
      codigo: "",
      nombre: "",
      descripcion: null,
      requiereInventario: false,
      requiereYarda: false,
      requiereGrua: false,
      activo: true,
    },
  });

  /**
   * Resetea el formulario cuando se abre/cierra el modal
   * Previene que datos viejos queden guardados
   */
  useEffect(() => {
    if (!isOpen) {
      form.reset();
    }
  }, [isOpen, form]);

  /**
   * Maneja el submit del formulario
   * useCallback para evitar recreación innecesaria
   */
  const onSubmit = useCallback(
    async (data: CreateObjetoRetiroFormData) => {
      try {
        const result = await createObjetoRetiro(data);

        if (result.error) {
          toast.error(result.message);
          console.error("❌ Error al crear:", result.message);
        } else {
          toast.success("✅ Objeto de retiro creado correctamente");
          form.reset();
          onOpenChange(false);
          onSuccess();
        }
      } catch (error) {
        console.error("❌ Error en catch:", error);
        toast.error("Error al crear el objeto de retiro");
      }
    },
    [form, onOpenChange, onSuccess]
  );

  const isSubmitting = form.formState.isSubmitting;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-blue-500" />
            <DialogTitle>Crear Objeto de Retiro</DialogTitle>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Código y Nombre */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="codigo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Código</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ej: OBJ-001"
                        {...field}
                        disabled={isSubmitting}
                      />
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
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ej: Llanta"
                        {...field}
                        disabled={isSubmitting}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Descripción */}
            <FormField
              control={form.control}
              name="descripcion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción (Opcional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Añade una descripción..."
                      {...field}
                      value={field.value || ""}
                      disabled={isSubmitting}
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Checkboxes */}
            <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
              <p className="text-sm font-semibold text-gray-700">Requisitos</p>

              <FormField
                control={form.control}
                name="requiereInventario"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={isSubmitting}
                      />
                    </FormControl>
                    <FormLabel className="font-normal cursor-pointer">
                      Requiere Inventario
                    </FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="requiereYarda"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={isSubmitting}
                      />
                    </FormControl>
                    <FormLabel className="font-normal cursor-pointer">
                      Requiere Corralón
                    </FormLabel>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="requiereGrua"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={isSubmitting}
                      />
                    </FormControl>
                    <FormLabel className="font-normal cursor-pointer">
                      Requiere Grúa
                    </FormLabel>
                  </FormItem>
                )}
              />
            </div>

            {/* Estado */}
            <FormField
              control={form.control}
              name="activo"
              render={({ field }) => (
                <FormItem className="flex items-center space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormLabel className="font-normal cursor-pointer">
                    Activo
                  </FormLabel>
                </FormItem>
              )}
            />

            {/* Botones */}
            <div className="flex gap-3 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Guardando..." : "Crear Objeto"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
