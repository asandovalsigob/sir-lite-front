"use client";

import { useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateObjetoRetiroSchema, UpdateObjetoRetiroFormData } from "@/schemas/objetoRetiroSchema";
import { updateObjetoRetiro } from "@/actions/objetoRetiroActions";
import { IGetObjetoRetiroResponse } from "@/interfaces/objetoRetiroInterfaces";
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
import { Package, Loader2 } from "lucide-react";

interface EditObjetoRetiroModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  objetoRetiro: IGetObjetoRetiroResponse;
  onSuccess: () => void;
}

/**
 * Modal para editar un objeto de retiro existente
 * Carga datos iniciales del objeto y permite su modificación
 */
export function EditObjetoRetiroModal({
  isOpen,
  onOpenChange,
  objetoRetiro,
  onSuccess,
}: EditObjetoRetiroModalProps) {

  const form = useForm<UpdateObjetoRetiroFormData>({
    resolver: zodResolver(updateObjetoRetiroSchema),
    mode: "onBlur",
  });

  /**
   * Carga los datos del objeto en el formulario cuando se abre el modal
   * o cuando el objeto seleccionado cambia
   */
  useEffect(() => {
    if (isOpen && objetoRetiro) {
      form.reset({
        codigo: objetoRetiro.codigo,
        nombre: objetoRetiro.nombre,
        descripcion: objetoRetiro.descripcion,
        requiereInventario: objetoRetiro.requiereInventario,
        requiereYarda: objetoRetiro.requiereYarda,
        requiereGrua: objetoRetiro.requiereGrua,
        activo: objetoRetiro.activo,
      });
    }
  }, [isOpen, objetoRetiro, form]);

  /**
   * Maneja el submit del formulario
   * useCallback para evitar recreación innecesaria
   */
  const onSubmit = useCallback(
    async (data: UpdateObjetoRetiroFormData) => {
      try {
        const result = await updateObjetoRetiro(objetoRetiro.idObjetoRetiro, data);

        if (result.error) {
          toast.error(result.message);
          console.error("❌ Error al actualizar:", result.message);
        } else {
          toast.success("✅ Objeto de retiro actualizado correctamente");
          onOpenChange(false);
          onSuccess();
        }
      } catch (error) {
        console.error("❌ Error en catch:", error);
        toast.error("Error al actualizar el objeto de retiro");
      }
    },
    [objetoRetiro.idObjetoRetiro, onOpenChange, onSuccess]
  );

  const isSubmitting = form.formState.isSubmitting;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-blue-500" />
              Editar Objeto de Retiro
            </DialogTitle>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancelar
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting}
                variant="save"
                form="edit-objeto-form"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  "Actualizar"
                )}
              </Button>
            </div>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form id="edit-objeto-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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


          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
