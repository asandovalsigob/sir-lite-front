"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Save, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { createMetodoPago } from "@/actions/metodosPagoActions";
import { metodoPagoSchema, MetodoPagoFormData } from "@/schemas/infracciones/metodosPagoSchema";

interface CreateMetodoPagoModalProps {
    onSuccess: () => void;
    isOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export function CreateMetodoPagoModal({
    onSuccess,
    isOpen: controlledIsOpen,
    onOpenChange: controlledOnOpenChange,
}: CreateMetodoPagoModalProps) {
    const [internalIsOpen, setInternalIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
    const setIsOpen = (open: boolean) => {
        if (controlledOnOpenChange) {
            controlledOnOpenChange(open);
        } else {
            setInternalIsOpen(open);
        }
    };

    const form = useForm<MetodoPagoFormData>({
        resolver: zodResolver(metodoPagoSchema),
        defaultValues: {
            nombre: "",
            descripcion: "",
            requiereValidacion: false,
            requiereReferencia: false,
            procesamiento: "inmediato",
            activo: true,
        },
    });

    async function onSubmit(data: MetodoPagoFormData) {
        setIsLoading(true);
        try {
            const result = await createMetodoPago(data);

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

            form.reset();
            setIsOpen(false);
            onSuccess();
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            {!controlledOnOpenChange && (
                <DialogTrigger asChild>
                    <Button className="gap-2">
                        <Plus className="h-4 w-4" />
                        Nuevo Método de Pago
                    </Button>
                </DialogTrigger>
            )}
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <div className="flex justify-between items-center">
                        <DialogTitle>Crear Nuevo Método de Pago</DialogTitle>
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setIsOpen(false)}
                                disabled={isLoading}
                            >
                                <X className="h-4 w-4 mr-1" />
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                size="sm"
                                disabled={isLoading}
                                variant="save"
                                form="create-metodo-pago-form"
                            >
                                <Save className="h-4 w-4 mr-1" />
                                {isLoading ? "Guardando..." : "Guardar"}
                            </Button>
                        </div>
                    </div>
                </DialogHeader>
                <Form {...form}>
                    <form id="create-metodo-pago-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="nombre"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nombre</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Efectivo" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="descripcion"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Descripción</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="Pago en efectivo en ventanilla"
                                            {...field}
                                            rows={3}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="procesamiento"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tipo de Procesamiento</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecciona el tipo de procesamiento" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="inmediato">Inmediato</SelectItem>
                                            <SelectItem value="diferido">Diferido</SelectItem>
                                            <SelectItem value="manual">Manual</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="requiereValidacion"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                        <FormLabel className="cursor-pointer text-sm">Requiere Validación</FormLabel>
                                        <FormControl>
                                            <Switch
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="requiereReferencia"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                        <FormLabel className="cursor-pointer text-sm">Requiere Referencia</FormLabel>
                                        <FormControl>
                                            <Switch
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                        </div>
                        <FormField
                            control={form.control}
                            name="activo"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                    <FormLabel className="cursor-pointer">Método de Pago Activo</FormLabel>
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
