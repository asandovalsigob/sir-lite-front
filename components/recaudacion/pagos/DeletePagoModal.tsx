"use client";

import { useState } from "react";
import { X, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

import { deletePago } from "@/actions/pagosActions";
import { IGetPagoResponse } from "@/interfaces/pagosInterfaces";

interface DeletePagoModalProps {
  onSuccess: () => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  pago: IGetPagoResponse;
}

export function DeletePagoModal({ 
  onSuccess,
  isOpen,
  onOpenChange,
  pago,
}: DeletePagoModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleDelete() {
    setIsLoading(true);
    try {
      const result = await deletePago(pago.idPago.toString());

      if (result.error) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      onOpenChange(false);
      onSuccess();
    } finally {
      setIsLoading(false);
    }
  }

  function handleCancel() {
    onOpenChange(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <DialogTitle>Eliminar Pago</DialogTitle>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCancel}
              disabled={isLoading}
            >
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
            <Button 
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              disabled={isLoading}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {isLoading ? "Eliminando..." : "Eliminar"}
            </Button>
          </div>
        </DialogHeader>
        <DialogDescription className="pt-4">
          ¿Está seguro que desea eliminar el pago con folio <strong>{pago.folioPago}</strong>?
          <br />
          <br />
          Esta acción no se puede deshacer.
        </DialogDescription>
      </DialogContent>
    </Dialog>
  );
}
