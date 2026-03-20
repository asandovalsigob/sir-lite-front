"use client";

import { useState } from "react";
import { Trash2, AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";

import { deleteOficial } from "@/actions/oficialessActions";
import { IGetOficialResponse } from "@/interfaces/vehicular/oficialesInterface";

interface DeleteOficialModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  oficial: IGetOficialResponse;
  onSuccess: () => void;
}

export function DeleteOficialModal({
  isOpen,
  onOpenChange,
  oficial,
  onSuccess,
}: DeleteOficialModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  async function onConfirm() {
    setIsLoading(true);
    try {
      const result = await deleteOficial(oficial.idOficial);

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
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Eliminar Oficial
          </DialogTitle>
          <DialogDescription className="space-y-3 pt-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm font-medium text-red-900">
                ¿Estás seguro de que deseas eliminar al oficial?
              </p>
              <p className="text-sm text-red-800 font-semibold mt-2">
                {oficial.nombre} {oficial.apellidoPaterno} {oficial.apellidoMaterno}
              </p>
            </div>
            <p className="text-sm text-gray-600">
              Esta acción no se puede deshacer y afectará todos los registros asociados.
            </p>
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-2 justify-end pt-4">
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
