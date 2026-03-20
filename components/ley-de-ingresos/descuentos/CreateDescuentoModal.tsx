"use client";

import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, X } from "lucide-react";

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

import { createDescuento } from "@/actions/descuentosActions";
import { descuentoSchema, DescuentoFormData } from "@/schemas/ley-de-ingresos/descuentosSchema";
import { CurrencyInput } from "@/components/shared/CurrencyInput";

interface CreateDescuentoModalProps {
    onSuccess: () => void;
    isOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export function CreateDescuentoModal({
    onSuccess,
    isOpen: controlledIsOpen,
    onOpenChange: controlledOnOpenChange,
}: CreateDescuentoModalProps) {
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

    const resolver = zodResolver(descuentoSchema) as Resolver<DescuentoFormData>;

    const form = useForm<DescuentoFormData>({
        resolver,
        defaultValues: {
            nombre: "",
            descripcion: "",
            tipoDescuento: "pronto_pago",
            tipoCalculo: "porcentaje",
            valor: 0,
            valorMaximo: null,
            valorMinimo: null,
            diasAplicacion: null,
            aplicableAutomaticamente: false,
            aplicableManualmente: false,
            acumulableConOtros: false,
            prioridadAplicacion: 1,
            requiereValidacion: false,
            requiereDocumentacion: false,
            requiereAutorizacion: false,
            nivelAutorizacionRequerido: null,
            fechaInicioVigencia: null,
            fechaFinVigencia: null,
            activo: true,
        },
    });

    async function onSubmit(data: DescuentoFormData) {
        setIsLoading(true);
        try {
            const result = await createDescuento(data);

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
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b">
                    <DialogTitle>Crear Nuevo Descuento</DialogTitle>
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setIsOpen(false)}
                            disabled={isLoading}
                        >
                            <X className="h-4 w-4 mr-2" />
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            variant={"save"}
                            onClick={form.handleSubmit(onSubmit)}
                            disabled={isLoading}
                        >
                            <Save className="h-4 w-4 mr-2" />
                            {isLoading ? "Guardando..." : "Guardar"}
                        </Button>
                    </div>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="nombre"
                                render={({ field }) => (
                                    <FormItem className="col-span-2">
                                        <FormLabel>Nombre *</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Ingrese el nombre del descuento" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="descripcion"
                                render={({ field }) => (
                                    <FormItem className="col-span-2">
                                        <FormLabel>Descripción *</FormLabel>
                                        <FormControl>
                                            <Textarea placeholder="Descripción del descuento" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="tipoDescuento"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tipo de Descuento *</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Seleccionar tipo" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="pronto_pago">Pronto Pago</SelectItem>
                                                <SelectItem value="adulto_mayor">Adulto Mayor</SelectItem>
                                                <SelectItem value="discapacidad">Discapacidad</SelectItem>
                                                <SelectItem value="estudiante">Estudiante</SelectItem>
                                                <SelectItem value="manual">Manual</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="tipoCalculo"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tipo de Cálculo *</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Seleccionar tipo" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="porcentaje">Porcentaje</SelectItem>
                                                <SelectItem value="monto_fijo">Monto fijo</SelectItem>
                                                <SelectItem value="uma_fija">UMA fija</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="valor"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Valor *</FormLabel>
                                        <FormControl>
                                            <CurrencyInput
                                                value={field.value}
                                                onValueChange={(val) => field.onChange(val ?? undefined)}
                                                placeholder="$0.00"
                                                emptyValue={undefined}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="valorMaximo"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Valor Máximo</FormLabel>
                                        <FormControl>
                                            <CurrencyInput
                                                value={field.value}
                                                onValueChange={field.onChange}
                                                placeholder="$0.00"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="diasAplicacion"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Días de Aplicación</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                placeholder="Ingrese los días de aplicación"
                                                {...field}
                                                value={field.value ?? ""}
                                                onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : null)}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="prioridadAplicacion"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Prioridad *</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                placeholder="Ingrese la prioridad"
                                                {...field}
                                                onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <div className="space-y-3 border-t pt-4">
                            <h3 className="font-semibold text-sm">Configuración</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <FormField
                                    control={form.control}
                                    name="aplicableAutomaticamente"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                            <FormLabel className="cursor-pointer text-sm">Aplicable Automáticamente</FormLabel>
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
                                    name="aplicableManualmente"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                            <FormLabel className="cursor-pointer text-sm">Aplicable Manualmente</FormLabel>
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
                                    name="acumulableConOtros"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                            <FormLabel className="cursor-pointer text-sm">Acumulable con Otros</FormLabel>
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
                                    name="requiereDocumentacion"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                            <FormLabel className="cursor-pointer text-sm">Requiere Documentación</FormLabel>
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
                                    name="requiereAutorizacion"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                            <FormLabel className="cursor-pointer text-sm">Requiere Autorización</FormLabel>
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
                                    name="activo"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                            <FormLabel className="cursor-pointer text-sm">Activo</FormLabel>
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
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
