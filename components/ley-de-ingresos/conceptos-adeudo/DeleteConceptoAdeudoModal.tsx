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
import { useToast } from "@/components/ui/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

import { deleteConceptoAdeudo } from "@/actions/conceptosAdeudoActions";
import { IGetConceptoAdeudoResponse } from "@/interfaces/conceptosAdeudoInterfaces";

interface DeleteConceptoAdeudoModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  concepto: IGetConceptoAdeudoResponse;
  onSuccess: () => void;
}

export function DeleteConceptoAdeudoModal({
  isOpen,
  onOpenChange,
  concepto,
  onSuccess,
}: DeleteConceptoAdeudoModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  async function onConfirm() {
    setIsLoading(true);
    try {
      const result = await deleteConceptoAdeudo(String(concepto.idConcepto));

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
          <DialogTitle>Desactivar Concepto de Adeudo</DialogTitle>
          <DialogDescription>
            ¿Estás seguro de que deseas desactivar el concepto <strong>{concepto.codigo}</strong> - {concepto.nombre}?
          </DialogDescription>
        </DialogHeader>
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Este concepto será marcado como inactivo. Podrá reactivarlo posteriormente si es necesario.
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
            {isLoading ? "Desactivando..." : "Desactivar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
