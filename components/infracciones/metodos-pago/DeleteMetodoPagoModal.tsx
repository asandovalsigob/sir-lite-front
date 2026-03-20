"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/components/ui/use-toast";

import { deleteMetodoPago } from "@/actions/metodosPagoActions";
import { IGetMetodoPagoResponse } from "@/interfaces/infracciones/metodosPagoInterface";

interface DeleteMetodoPagoModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    metodoPago: IGetMetodoPagoResponse;
    onSuccess: () => void;
}

export function DeleteMetodoPagoModal({
    isOpen,
    onOpenChange,
    metodoPago,
    onSuccess,
}: DeleteMetodoPagoModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    async function handleDelete() {
        setIsLoading(true);
        try {
            const result = await deleteMetodoPago(metodoPago.idMetodoPago);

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
        <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                        <Trash2 className="h-5 w-5 text-red-600" />
                        ¿Eliminar Método de Pago?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        ¿Estás seguro de que deseas eliminar el método de pago{" "}
                        <span className="font-semibold">{metodoPago.nombre}</span>?
                        Esta acción no se puede deshacer.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isLoading}>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={handleDelete}
                        disabled={isLoading}
                        className="bg-red-600 hover:bg-red-700"
                    >
                        {isLoading ? "Eliminando..." : "Eliminar"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
