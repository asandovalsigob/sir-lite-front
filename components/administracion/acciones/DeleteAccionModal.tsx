'use client';

import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { IAccion } from '@/interfaces/accionInterfaces';
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface DeleteAccionModalProps {
  open: boolean;
  accion: IAccion | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export const DeleteAccionModal = ({
  open,
  accion,
  onConfirm,
  onCancel,
}: DeleteAccionModalProps) => {
  if (!accion) return null;

  return (
    <AlertDialog open={open} onOpenChange={onCancel}>
      <AlertDialogContent>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro de eliminar esta acción?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La acción <strong>{accion.nombre}</strong> será eliminada permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <motion.div
            className="flex justify-end space-x-4"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.2 }}
          >
            <Button variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={onConfirm}>
              Eliminar
            </Button>
          </motion.div>
        </motion.div>
      </AlertDialogContent>
    </AlertDialog>
  );
}