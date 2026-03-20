"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  updateCategoriaEvidenciaSchema,
  UpdateCategoriaEvidenciaFormData,
} from "@/schemas/categoriasEvidenciaSchema";
import {
  updateCategoriaEvidencia,
} from "@/actions/categoriasEvidenciaActions";
import { IGetCategoriaEvidenciaResponse } from "@/interfaces/categoriasEvidenciaInterfaces";
import { toast } from "sonner";

interface EditCategoriaEvidenciaModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  categoria: IGetCategoriaEvidenciaResponse | null;
  onSuccess: () => void;
}

export function EditCategoriaEvidenciaModal({
  isOpen,
  onOpenChange,
  categoria,
  onSuccess,
}: EditCategoriaEvidenciaModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<UpdateCategoriaEvidenciaFormData>({
    resolver: zodResolver(updateCategoriaEvidenciaSchema),
    mode: "onBlur",
    defaultValues: {
      nombre: "",
      descripcion: "",
      esPublico: true,
      activo: true,
    },
  });

  useEffect(() => {
    if (categoria && isOpen) {
      form.reset({
        nombre: categoria.nombre,
        descripcion: categoria.descripcion,
        esPublico: categoria.esPublico,
        activo: categoria.activo,
      });
    }
  }, [categoria, isOpen, form]);

  async function onSubmit(data: UpdateCategoriaEvidenciaFormData) {
    if (!categoria) return;

    setIsSubmitting(true);
    try {
      const result = await updateCategoriaEvidencia(categoria.idCategoriaEvidencia, data);

      if (result.error) {
        toast.error("Error", {
          description: result.message,
        });
      } else {
        toast.success("✅ Categoría actualizada", {
          description: result.message,
        });
        onSuccess();
        onOpenChange(false);
      }
    } catch (error) {
      console.error("❌ Error:", error);
      toast.error("Error al actualizar la categoría");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <div>
              <DialogTitle>Editar Categoría de Evidencia</DialogTitle>
              <DialogDescription>
                Edita los datos de la categoría de evidencia.
              </DialogDescription>
            </div>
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
                form="edit-categoria-form"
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
          <form id="edit-categoria-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="nombre"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="ej: Fotografía de Placas"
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
              name="descripcion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe esta categoría de evidencia..."
                      {...field}
                      disabled={isSubmitting}
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="esPublico"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Visibilidad</FormLabel>
                  <Select
                    onValueChange={(value) =>
                      field.onChange(value === "public")
                    }
                    value={field.value ? "public" : "private"}
                    disabled={isSubmitting}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="public">Público</SelectItem>
                      <SelectItem value="private">Privado</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Indica si esta categoría es visible para todos
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="activo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Estado</FormLabel>
                  <Select
                    onValueChange={(value) =>
                      field.onChange(value === "active")
                    }
                    value={field.value ? "active" : "inactive"}
                    disabled={isSubmitting}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="active">Activo</SelectItem>
                      <SelectItem value="inactive">Inactivo</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Marca la categoría como activa o inactiva
                  </FormDescription>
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
