"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";

import { deleteClasificacionLicencia } from "@/actions/clasificacionLicenciaActions";
import { IGetClasificacionLicenciaResponse } from "@/interfaces/clasificacionLicenciaInterfaces";

interface DeleteClasificacionLicenciaModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  clasificacion: IGetClasificacionLicenciaResponse;
  onSuccess: () => void;
}

export function DeleteClasificacionLicenciaModal({
  isOpen,
  onOpenChange,
  clasificacion,
  onSuccess,
}: DeleteClasificacionLicenciaModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  async function onConfirm() {
    setIsLoading(true);
    try {
      const result = await deleteClasificacionLicencia(clasificacion.idClasificacionLicencia);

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
          <DialogTitle>Eliminar Tipo de Licencia</DialogTitle>
          <DialogDescription>
            ¿Estás seguro de que deseas eliminar el tipo de licencia <strong>{clasificacion.nombre}</strong>?
            <br />
            Esta acción desactivará la clasificación en el sistema.
          </DialogDescription>
        </DialogHeader>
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
      </DialogContent>
    </Dialog>
  );
}
