"use client";

import { useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  createCategoriaEvidenciaSchema,
  CreateCategoriaEvidenciaFormData,
} from "@/schemas/categoriasEvidenciaSchema";
import { createCategoriaEvidencia } from "@/actions/categoriasEvidenciaActions";
import { toast } from "sonner";

interface CreateCategoriaEvidenciaModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CreateCategoriaEvidenciaModal({
  isOpen,
  onOpenChange,
  onSuccess,
}: CreateCategoriaEvidenciaModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CreateCategoriaEvidenciaFormData>({
    resolver: zodResolver(createCategoriaEvidenciaSchema),
    mode: "onBlur",
    defaultValues: {
      codigo: "",
      nombre: "",
      descripcion: "",
      esPublico: true,
    },
  });

  async function onSubmit(data: CreateCategoriaEvidenciaFormData) {
    setIsSubmitting(true);
    try {
      const result = await createCategoriaEvidencia(data);

      if (result.error) {
        toast.error("Error", {
          description: result.message,
        });
      } else {
        toast.success("✅ Categoría creada", {
          description: result.message,
        });
        form.reset();
        onSuccess();
        onOpenChange(false);
      }
    } catch (error) {
      console.error("❌ Error:", error);
      toast.error("Error al crear la categoría");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Crear Nueva Categoría de Evidencia</DialogTitle>
          <DialogDescription>
            Completa los datos para crear una nueva categoría de evidencia
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="codigo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Código</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="ej: PLACAS"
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
                    defaultValue={field.value ? "public" : "private"}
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

            <div className="flex gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1"
              >
                {isSubmitting ? "Guardando..." : "Guardar Categoría"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
