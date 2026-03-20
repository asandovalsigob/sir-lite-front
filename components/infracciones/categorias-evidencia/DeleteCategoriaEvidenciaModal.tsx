"use client";

import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

import { deleteCategoriaEvidencia } from "@/actions/categoriasEvidenciaActions";
import { IGetCategoriaEvidenciaResponse } from "@/interfaces/categoriasEvidenciaInterfaces";
import { toast } from "sonner";

interface DeleteCategoriaEvidenciaModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  categoria: IGetCategoriaEvidenciaResponse | null;
  onSuccess: () => void;
}

export function DeleteCategoriaEvidenciaModal({
  isOpen,
  onOpenChange,
  categoria,
  onSuccess,
}: DeleteCategoriaEvidenciaModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    if (!categoria) return;

    setIsDeleting(true);
    try {
      const result = await deleteCategoriaEvidencia(
        categoria.idCategoriaEvidencia
      );

      if (result.error) {
        toast.error("Error", {
          description: result.message,
        });
      } else {
        toast.success("✅ Categoría eliminada", {
          description: result.message,
        });
        onSuccess();
        onOpenChange(false);
      }
    } catch (error) {
      console.error("❌ Error:", error);
      toast.error("Error al eliminar la categoría");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Eliminar Categoría de Evidencia</DialogTitle>
          <DialogDescription>
            Esta acción no se puede deshacer
          </DialogDescription>
        </DialogHeader>

        {categoria && (
          <div className="space-y-4">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Advertencia</AlertTitle>
              <AlertDescription>
                ¿Está seguro de que desea eliminar la categoría{" "}
                <strong>{categoria.nombre}</strong>? Esta acción desactivará la
                categoría en el sistema.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-gray-500">Código:</p>
                  <p className="font-mono font-semibold">{categoria.codigo}</p>
                </div>
                <div>
                  <p className="text-gray-500">Estado:</p>
                  <p className="font-semibold">
                    {categoria.activo ? "Activo" : "Inactivo"}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isDeleting}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1"
              >
                {isDeleting ? "Eliminando..." : "Eliminar"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
