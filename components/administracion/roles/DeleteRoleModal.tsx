'use client';

import { Button } from '@/components/ui/button';
import { IRol } from '@/interfaces/rolInterfaces';
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface DeleteRoleModalProps {
  open: boolean;
  role: IRol | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export const DeleteRoleModal = ({
  open,
  role,
  onConfirm,
  onCancel,
}: DeleteRoleModalProps) => {
  if (!role) return null;

  return (
    <AlertDialog open={open} onOpenChange={onCancel}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Estás seguro de eliminar este rol?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción no se puede deshacer. El rol <strong>{role.nombre}</strong> será eliminado permanentemente.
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