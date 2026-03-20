"use client";

import { useState } from "react";
import { Trash2, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";

import { deleteTerminal } from "@/actions/terminalesActions";
import { IGetTerminalResponse } from "@/interfaces/terminalesInterface";

interface DeleteTerminalModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  terminal: IGetTerminalResponse;
  onSuccess: () => void;
}

export function DeleteTerminalModal({
  isOpen,
  onOpenChange,
  terminal,
  onSuccess,
}: DeleteTerminalModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  async function onConfirm() {
    setIsLoading(true);
    try {
      const result = await deleteTerminal(terminal.idTerminal);

      if (result.error) {
        toast({
          variant: "destructive",
          title: "❌ Error",
          description: result.message,
        });
        return;
      }

      toast({
        title: "✅ Éxito",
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
          <DialogTitle>Eliminar Terminal</DialogTitle>
          <DialogDescription>
            ¿Estás seguro de que deseas eliminar la terminal <strong>{terminal.codigo}</strong> - {terminal.nombre}?
            <br />
            Esta acción no se puede deshacer.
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
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Eliminando...
              </>
            ) : (
              "Eliminar"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
