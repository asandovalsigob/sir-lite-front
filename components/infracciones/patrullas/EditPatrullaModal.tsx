"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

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

import { updatePatrulla } from "@/actions/patrullasActions";
import { patrullaEditSchema, PatrullaEditFormData } from "@/schemas/vehicular/patrullasSchema";
import { IGetPatrullaResponse } from "@/interfaces/vehicular/patrullasInterface";

interface EditPatrullaModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  patrulla: IGetPatrullaResponse;
  onSuccess: () => void;
}

export function EditPatrullaModal({
  isOpen,
  onOpenChange,
  patrulla,
  onSuccess,
}: EditPatrullaModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<PatrullaEditFormData>({
    resolver: zodResolver(patrullaEditSchema),
    defaultValues: {
      numeroPatrulla: patrulla.numeroPatrulla,
      placas: patrulla.placas,
      modelo: patrulla.modelo,
      activo: patrulla.activo,
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        numeroPatrulla: patrulla.numeroPatrulla,
        placas: patrulla.placas,
        modelo: patrulla.modelo,
        activo: patrulla.activo,
      });
    }
  }, [isOpen, patrulla, form]);

  async function onSubmit(data: PatrullaEditFormData) {
    setIsLoading(true);
    try {
      const result = await updatePatrulla(patrulla.idPatrulla, data);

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
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle>Editar Patrulla</DialogTitle>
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
                form="edit-patrulla-form"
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
          <form id="edit-patrulla-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="numeroPatrulla"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Número de Patrulla</FormLabel>
                  <FormControl>
                    <Input placeholder="P-001" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="placas"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Placas</FormLabel>
                  <FormControl>
                    <Input placeholder="ABC-123" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="modelo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Modelo</FormLabel>
                  <FormControl>
                    <Input placeholder="Ford Explorer 2023" {...field} />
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
                  <FormLabel className="cursor-pointer">Patrulla Activa</FormLabel>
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
