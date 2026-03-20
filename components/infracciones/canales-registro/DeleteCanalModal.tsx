"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { deleteCanalRegistro } from "@/actions/canalesRegistroActions";
import { IGetCanalRegistroResponse } from "@/interfaces/canalesRegistroInterface";

interface Props {
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  canal: IGetCanalRegistroResponse;
  onSuccess: () => void;
}

export function DeleteCanalModal({ isOpen: controlledIsOpen, onOpenChange: controlledOnOpenChange, canal, onSuccess }: Props) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const setIsOpen = (open: boolean) => {
    if (controlledOnOpenChange) controlledOnOpenChange(open);
    else setInternalIsOpen(open);
  };

  async function onDelete() {
    setIsLoading(true);
    try {
      const res = await deleteCanalRegistro(canal.idCanalRegistro);
      if (res.error) {
        toast({ variant: 'destructive', title: 'Error', description: res.message });
        return;
      }
      toast({ title: 'Éxito', description: res.message });
      setIsOpen(false);
      onSuccess();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Eliminar Canal</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p>¿Deseas eliminar el canal <strong>{canal.nombre}</strong>?</p>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setIsOpen(false)} disabled={isLoading}>Cancelar</Button>
            <Button variant="destructive" onClick={onDelete} disabled={isLoading}>{isLoading ? 'Eliminando...' : 'Eliminar'}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default DeleteCanalModal;
