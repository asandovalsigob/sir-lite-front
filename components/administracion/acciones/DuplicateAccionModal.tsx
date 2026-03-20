'use client';

import { motion } from 'motion/react';
import { Copy } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { DuplicateAccionFormData, duplicateAccionSchema } from '@/schemas/accionSchema';
import { IAccion } from '@/interfaces/accionInterfaces';
import { duplicateAccion } from '@/actions/accionActions';
import { useToast } from '@/components/ui/use-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ButtonLoader } from '@/components/shared/Loaders';

interface DuplicateAccionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accion: IAccion | null;
}

export const DuplicateAccionModal = ({ open, onOpenChange, accion }: DuplicateAccionModalProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<DuplicateAccionFormData>({
    resolver: zodResolver(duplicateAccionSchema),
    defaultValues: {
      nuevoCodigo: '',
      nuevoNombre: '',
    },
  });

  // Mutation para duplicar acción
  const duplicateMutation = useMutation({
    mutationFn: (data: { id_modulo_accion: number; nuevoCodigo: string; nuevoNombre: string }) =>
      duplicateAccion(data),
    onSuccess: (result) => {
      if (result.error) {
        toast({
          title: 'Error',
          description: result.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Acción duplicada',
          description: result.message,
        });
        queryClient.invalidateQueries({ queryKey: ['acciones'] });
        form.reset();
        onOpenChange(false);
      }
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'No se pudo duplicar la acción',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (data: DuplicateAccionFormData) => {
    if (!accion) return;

    duplicateMutation.mutate({
      id_modulo_accion: accion.id_modulo_accion,
      ...data,
    });
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!duplicateMutation.isPending) {
      onOpenChange(newOpen);
      if (!newOpen) {
        form.reset();
      }
    }
  };

  if (!accion) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <div className="bg-blue-100 p-2 rounded-lg mr-3">
                <Copy className="w-5 h-5 text-blue-700" />
              </div>
              Duplicar Acción
            </DialogTitle>
            <DialogDescription>
               Duplicar la acción &quot;{accion.nombre}&quot;. Ingrese los nuevos datos para la acción duplicada.
            </DialogDescription>
          </DialogHeader>
        </motion.div>

        <Form {...form}>
          <motion.form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.08,
                  delayChildren: 0.1,
                },
              },
            }}
          >
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 10 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
              }}
            >
              <FormField
                control={form.control}
                name="nuevoCodigo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nuevo Código</FormLabel>
                    <FormControl>
                      <Input placeholder="Ingrese el nuevo código" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </motion.div>

            <motion.div
              variants={{
                hidden: { opacity: 0, y: 10 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
              }}
            >
              <FormField
                control={form.control}
                name="nuevoNombre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nuevo Nombre</FormLabel>
                    <FormControl>
                      <Input placeholder="Ingrese el nuevo nombre" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </motion.div>

            <motion.div
              className="flex justify-end space-x-4 pt-4"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.2 }}
            >
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={duplicateMutation.isPending}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={duplicateMutation.isPending}>
                {duplicateMutation.isPending ? (
                  <>
                    <ButtonLoader size="sm" />
                    Duplicando...
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Duplicar
                  </>
                )}
              </Button>
            </motion.div>
          </motion.form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
