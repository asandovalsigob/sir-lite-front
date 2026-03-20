"use client";

import { useState, useEffect } from "react";
import { updateRetiroStatus } from "@/actions/retirosActions";
import { IGetRetiroResponse } from "@/interfaces/retirosInterfaces";
import { IGetEstadoRetiroResponse } from "@/interfaces/estadosRetiroInterfaces";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ChangeRetiroStatusModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  retiro: IGetRetiroResponse;
  onSuccess: () => void;
  estadosRetiro: IGetEstadoRetiroResponse[];
}

export function ChangeRetiroStatusModal({
  isOpen,
  onOpenChange,
  retiro,
  onSuccess,
  estadosRetiro,
}: ChangeRetiroStatusModalProps) {
  const [newStatus, setNewStatus] = useState(retiro.idEstadoRetiro);
  const [isLoading, setIsLoading] = useState(false);

  // Sincronizar el estado cuando cambie el retiro o se abra el modal
  useEffect(() => {
    if (isOpen) {
      setNewStatus(retiro.idEstadoRetiro);
    }
  }, [retiro.idEstadoRetiro, isOpen]);

  // Función helper para obtener colores del estado
  const getEstadoColor = (estadoCodigo: string): string => {
    const estadoUpper = estadoCodigo.toUpperCase();
    const colorClasses: Record<string, string> = {
      LIBERADO: "bg-green-100 text-green-800 border-green-300",
      RETIRADO: "bg-yellow-100 text-yellow-800 border-yellow-300",
      RETENIDO_CON_ADEUDO: "bg-orange-100 text-orange-800 border-orange-300",
      RETENIDO_SIN_ADEUDO: "bg-blue-100 text-blue-800 border-blue-300",
    };
    return colorClasses[estadoUpper] || "bg-gray-100 text-gray-800 border-gray-300";
  };

  const handleSave = async () => {
    if (newStatus === retiro.idEstadoRetiro) {
      toast.info("El estado es igual al actual");
      return;
    }

    setIsLoading(true);
    try {
      const result = await updateRetiroStatus(retiro.idRetiro, newStatus);

      if (result.error) {
        toast.error(result.message);
      } else {
        toast.success("Estado actualizado correctamente");
        onSuccess();
        onOpenChange(false);
      }
    } catch (error) {
      toast.error("Error al actualizar el estado");
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Cambiar Estado del Retiro</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="text-sm text-gray-600">
            <p className="mb-2">Folio: <span className="font-medium">{retiro.folioRetiro}</span></p>

            <div className="flex items-center gap-2 flex-wrap">
              {(() => {
                const estadoActualCodigo = retiro.estados_retiro?.codigo || estadosRetiro.find(e => e.idEstadoRetiro === retiro.idEstadoRetiro)?.codigo || retiro.estadoRetiro;
                const estadoNuevoCodigo = estadosRetiro.find(e => e.idEstadoRetiro === newStatus)?.codigo || "";

                return (
                  <>
                    <Badge
                      variant="outline"
                      className={getEstadoColor(estadoActualCodigo)}
                    >
                      {estadoActualCodigo.replaceAll("_", " ")}
                    </Badge>
                    <span className="text-gray-400">→</span>
                    <Badge
                      variant="outline"
                      className={getEstadoColor(estadoNuevoCodigo)}
                    >
                      {estadoNuevoCodigo.replaceAll("_", " ")}
                    </Badge>
                  </>
                );
              })()}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Nuevo Estado</label>
            <Select value={String(newStatus)} onValueChange={(val) => setNewStatus(Number(val))}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Seleccionar estado" />
              </SelectTrigger>
              <SelectContent>
                {estadosRetiro.map((estado) => (
                  <SelectItem key={estado.idEstadoRetiro} value={String(estado.idEstadoRetiro)}>
                    {estado.codigo.replaceAll("_", " ").toUpperCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <div className="grid grid-cols-2 items-center justify-center w-full gap-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
              className="w-full"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={isLoading || newStatus === retiro.idEstadoRetiro}
              className="w-full"
              variant={'save'}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                "Guardar"
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
