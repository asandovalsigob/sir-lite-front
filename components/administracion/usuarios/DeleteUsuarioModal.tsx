'use client';

import { Button } from '@/components/ui/button';
import { IUsuarioWithCount } from '@/interfaces/usuarioInterfaces';
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface DeleteUsuarioModalProps {
  open: boolean;
  usuario: IUsuarioWithCount | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export const DeleteUsuarioModal = ({
  open,
  usuario,
  onConfirm,
  onCancel,
}: DeleteUsuarioModalProps) => {
  if (!usuario) return null;

  return (
    <AlertDialog open={open} onOpenChange={onCancel}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Estás seguro de eliminar este usuario?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción no se puede deshacer. El usuario <strong>{usuario.nombre} {usuario.apellido_paterno}</strong> será eliminado permanentemente.
            {usuario._count && usuario._count.usuarioRoles > 0 && (
              <span className="block mt-2 text-red-600">
                Advertencia: Este usuario tiene {usuario._count.usuarioRoles} roles asignados.
              </span>
            )}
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