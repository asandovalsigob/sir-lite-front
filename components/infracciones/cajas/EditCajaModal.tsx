"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";

import { updateCaja } from "@/actions/cajasActions";
import { cajaEditSchema, CajaEditFormData } from "@/schemas/infracciones/cajasSchema";
import { IGetCajaResponse } from "@/interfaces/infracciones/cajasInterface";

interface EditCajaModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    caja: IGetCajaResponse;
    onSuccess: () => void;
}

export function EditCajaModal({
    isOpen,
    onOpenChange,
    caja,
    onSuccess,
}: EditCajaModalProps) {
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const form = useForm<CajaEditFormData>({
        resolver: zodResolver(cajaEditSchema),
        defaultValues: {
            nombre: caja.nombre,
            ubicacion: caja.ubicacion,
            tipoVentanilla: caja.tipoVentanilla,
            activa: caja.activa,
        },
    });

    useEffect(() => {
        if (isOpen) {
            form.reset({
                nombre: caja.nombre,
                ubicacion: caja.ubicacion,
                tipoVentanilla: caja.tipoVentanilla,
                activa: caja.activa,
            });
        }
    }, [isOpen, caja, form]);

    async function onSubmit(data: CajaEditFormData) {
        setIsLoading(true);
        try {
            const result = await updateCaja(caja.idCaja, data);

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
                    <div className="flex justify-between items-center">
                        <DialogTitle>Editar Caja</DialogTitle>
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={isLoading}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                disabled={isLoading}
                                variant="save"
                                form="edit-caja-form"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Actualizando...
                                    </>
                                ) : (
                                    "Actualizar"
                                )}
                            </Button>
                        </div>
                    </div>
                </DialogHeader>
                <Form {...form}>
                    <form id="edit-caja-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="nombre"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nombre</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Caja 1 - Infracciones" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="ubicacion"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Ubicación</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Edificio principal, primer piso" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="tipoVentanilla"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tipo de Ventanilla</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecciona el tipo" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="presencial">Presencial</SelectItem>
                                            <SelectItem value="virtual">Virtual</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="activa"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                    <FormLabel className="cursor-pointer">Caja Activa</FormLabel>
                                    <FormControl>
                                        <Switch
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
