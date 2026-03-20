"use client";

import { useState } from "react";
import { Trash2, AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/components/ui/use-toast";

import { deleteArticuloLey } from "@/actions/articulosLeyIngresosActions";
import { IGetArticuloLeyResponse } from "@/interfaces/articulosLeyIngresosInterfaces";

interface DeleteArticuloLeyModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  articulo: IGetArticuloLeyResponse;
  onSuccess: () => void;
}

export function DeleteArticuloLeyModal({
  isOpen,
  onOpenChange,
  articulo,
  onSuccess,
}: DeleteArticuloLeyModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  async function onConfirm() {
    setIsLoading(true);
    try {
      const result = await deleteArticuloLey(articulo.idArticuloLey);

      if (result.error) {
        // Verificar si es un error de conflicto (409)
        if (result.message.includes("No se puede eliminar")) {
          toast({
            variant: "destructive",
            title: "No se puede eliminar",
            description: result.message,
          });
        } else {
          toast({
            variant: "destructive",
            title: "Error",
            description: result.message,
          });
        }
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
          <DialogTitle>Eliminar Artículo de Ley</DialogTitle>
          <DialogDescription>
            ¿Estás seguro de que deseas eliminar el artículo <strong>{articulo.numeroArticulo}</strong> de la ley?
            <br />
            Esta acción no se puede deshacer.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Si este artículo tiene conceptos de adeudo asociados, no podrá ser eliminado. En ese caso, considere desactivarlo.
            </AlertDescription>
          </Alert>
          <div className="flex gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={onConfirm}
              disabled={isLoading}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              {isLoading ? "Eliminando..." : "Eliminar"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
