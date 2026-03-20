"use client";

import { useCallback } from "react";
import { deleteObjetoRetiro } from "@/actions/objetoRetiroActions";
import { IGetObjetoRetiroResponse } from "@/interfaces/objetoRetiroInterfaces";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { AlertTriangle, Package } from "lucide-react";

interface DeleteObjetoRetiroModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  objetoRetiro: IGetObjetoRetiroResponse;
  onSuccess: () => void;
}

/**
 * Modal para confirmar eliminación de un objeto de retiro
 * Implementa soft delete con confirmación
 */
export function DeleteObjetoRetiroModal({
  isOpen,
  onOpenChange,
  objetoRetiro,
  onSuccess,
}: DeleteObjetoRetiroModalProps) {
  /**
   * Maneja la eliminación del objeto
   * useCallback para evitar recreación innecesaria
   */
  const handleDelete = useCallback(async () => {
    try {
      const result = await deleteObjetoRetiro(objetoRetiro.idObjetoRetiro);

      if (result.error) {
        toast.error(result.message);
        console.error("❌ Error al eliminar:", result.message);
      } else {
        toast.success("✅ Objeto de retiro eliminado correctamente");
        onOpenChange(false);
        onSuccess();
      }
    } catch (error) {
      console.error("❌ Error en catch:", error);
      toast.error("Error al eliminar el objeto de retiro");
    }
  }, [objetoRetiro.idObjetoRetiro, onOpenChange, onSuccess]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <DialogTitle>Eliminar Objeto de Retiro</DialogTitle>
          </div>
          <DialogDescription>
            ¿Está seguro de que desea eliminar el objeto de retiro{" "}
            <span className="font-semibold text-foreground">&quot;{objetoRetiro.nombre}&quot;</span>?
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 bg-amber-50 p-4 rounded-lg border border-amber-200">
          <div className="flex items-start gap-2">
            <Package className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-amber-900">
              <p className="font-semibold">Código:</p>
              <p>{objetoRetiro.codigo}</p>
            </div>
          </div>
          {objetoRetiro._count && objetoRetiro._count.retiros > 0 && (
            <div className="text-sm text-amber-900">
              <p className="font-semibold">Retiros registrados: {objetoRetiro._count.retiros}</p>
            </div>
          )}
        </div>

        <DialogFooter className="flex gap-3 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
          >
            Eliminar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
