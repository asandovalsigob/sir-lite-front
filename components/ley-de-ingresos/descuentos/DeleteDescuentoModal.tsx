"use client";

import { useState } from "react";
import { Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";

import { deleteDescuento } from "@/actions/descuentosActions";
import { IGetDescuentoResponse } from "@/interfaces/ley-de-ingresos/descuentosInterface";

interface DeleteDescuentoModalProps {
    descuento: IGetDescuentoResponse;
    onSuccess: () => void;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

export function DeleteDescuentoModal({
    descuento,
    onSuccess,
    isOpen,
    onOpenChange,
}: DeleteDescuentoModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    async function handleDelete() {
        setIsLoading(true);
        try {
            const result = await deleteDescuento(descuento.idDescuento);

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
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b">
                    <div>
                        <DialogTitle>Eliminar Descuento</DialogTitle>
                        <DialogDescription className="mt-2">
                            Esta acción no se puede deshacer. ¿Está seguro que desea eliminar este descuento?
                        </DialogDescription>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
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

                <div className="space-y-4 pt-4">
                    <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Código</p>
                                <p className="text-base font-semibold">{descuento.codigo}</p>
                            </div>
                            <Badge variant={descuento.activo ? "success_outline" : "destructive_outline"}>
                                {descuento.activo ? "Activo" : "Inactivo"}
                            </Badge>
                        </div>

                        <div>
                            <p className="text-sm font-medium text-gray-500">Nombre</p>
                            <p className="text-base">{descuento.nombre}</p>
                        </div>

                        <div>
                            <p className="text-sm font-medium text-gray-500">Descripción</p>
                            <p className="text-base">{descuento.descripcion}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Tipo</p>
                                <p className="text-base capitalize">{descuento.tipoDescuento}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">Valor</p>
                                <p className="text-base">
                                    {descuento.tipoCalculo === "porcentaje"
                                        ? `${descuento.valor}%`
                                        : `$${descuento.valor}`}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
