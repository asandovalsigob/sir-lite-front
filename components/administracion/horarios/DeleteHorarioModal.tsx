'use client';

import { Button } from '@/components/ui/button';
import { IHorario } from '@/interfaces/horarioInterfaces';
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface DeleteHorarioModalProps {
  open: boolean;
  horario: IHorario | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export const DeleteHorarioModal = ({
  open,
  horario,
  onConfirm,
  onCancel,
}: DeleteHorarioModalProps) => {
  if (!horario) return null;

  return (
    <AlertDialog open={open} onOpenChange={onCancel}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Estás seguro de eliminar este horario?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción no se puede deshacer. El horario <strong>{horario.nombre}</strong> será eliminado permanentemente.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex justify-end space-x-4">
          <Button variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            Eliminar
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}