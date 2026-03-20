'use client';

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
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
} from '@/components/ui/form';
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Edit } from "lucide-react";
import { useForm } from 'react-hook-form';
import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { ButtonLoader } from "@/components/shared/Loaders";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateEmpresaSchema, type UpdateEmpresaFormData } from "@/schemas/empresaSchema";
import { updateEmpresa } from "@/actions/empresaActions";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
    catalogoTimezones,
    catalogoCurrencies,
    catalogoLanguages,
    catalogoMeses,
    generarDias
} from "@/lib/utils";
import { useRouter } from "next/navigation";
import { IUpdateEmpresaPayload } from "@/interfaces/empresaInterfaces";

interface UpdateEmpresasProps {
    empresa: {
        id_empresa: number;
        codigo: string;
        nombre: string;
        tipo: string;
        activa: boolean;
        configuracion: {
            timezone: string;
            currency: string;
            language: string;
            fiscal_year_start: string;
        };
    };
    isEditModalOpen: boolean;
    setIsEditModalOpen: (open: boolean) => void;
}

export const UpdateEmpresasModal = ({ empresa, isEditModalOpen, setIsEditModalOpen }: UpdateEmpresasProps) => {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const router = useRouter();

    // Estados para manejar el mes y día seleccionados
    const [mesSeleccionado, setMesSeleccionado] = useState<string>('');
    const [diaSeleccionado, setDiaSeleccionado] = useState<string>('');

    const form = useForm<UpdateEmpresaFormData>({
        resolver: zodResolver(updateEmpresaSchema),
        defaultValues: {
            nombre: '',
            timezone: '',
            currency: '',
            language: '',
            fiscal_year_start: '',
            activa: true
        }
    });

    // Mutation para actualizar empresa
    const updateMutation = useMutation({
        mutationFn: (data: { id: number; payload: IUpdateEmpresaPayload }) => updateEmpresa(data.id, data.payload),
        onSuccess: (result) => {
            if (result.error) {
                toast({
                    title: 'Error',
                    description: result.message,
                    variant: 'destructive',
                });
            } else {
                toast({
                    title: 'Entidad actualizada',
                    description: result.message,
                });
                queryClient.invalidateQueries({ queryKey: ['empresas'] });
                setIsEditModalOpen(false);
            }
            router.refresh();
        },
        onError: () => {
            toast({
                title: 'Error',
                description: 'Ocurrió un error al actualizar la entidad.',
                variant: 'destructive',
            });
        }
    });

    // Efecto para cargar los datos de la empresa cuando se abre el modal
    useEffect(() => {
        if (isEditModalOpen && empresa) {
            // Cargar datos del formulario
            form.reset({
                nombre: empresa.nombre,
                timezone: empresa.configuracion.timezone,
                currency: empresa.configuracion.currency,
                language: empresa.configuracion.language,
                fiscal_year_start: empresa.configuracion.fiscal_year_start,
                activa: empresa.activa
            });

            // Extraer mes y día de fiscal_year_start
            if (empresa.configuracion.fiscal_year_start) {
                const [dia, mes] = empresa.configuracion.fiscal_year_start.split('-');
                setDiaSeleccionado(dia);
                setMesSeleccionado(mes);
            }
        }
    }, [isEditModalOpen, empresa, form]);

    const onSubmit = (data: UpdateEmpresaFormData) => {
        const payload = {
            nombre: data.nombre,
            configuracion: {
                timezone: data.timezone,
                currency: data.currency,
                language: data.language,
                fiscal_year_start: data.fiscal_year_start,
                updated_at: new Date().toISOString().split('T')[0] // YYYY-MM-DD
            }
        };

        updateMutation.mutate({ id: empresa.id_empresa, payload });
    };

    return (
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
            <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Editar Entidad</DialogTitle>
                    <DialogDescription>
                        Actualiza la información de la entidad &quot;{empresa?.nombre}&quot;.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="sm:space-y-2 grid grid-cols-1 sm:grid-cols-2 gap-4"
                        >
                            {/* Código (solo lectura) */}
                            <div>
                                <FormLabel>Código (No editable)</FormLabel>
                                <Input
                                    value={empresa?.codigo || ''}
                                    disabled
                                    className="bg-gray-50 text-gray-500"
                                />
                            </div>

                            {/* Tipo (solo lectura) */}
                            <div>
                                <FormLabel>Tipo (No editable)</FormLabel>
                                <Input
                                    value={empresa?.tipo || ''}
                                    disabled
                                    className="bg-gray-50 text-gray-500"
                                />
                            </div>

                            <FormField
                                control={form.control}
                                name="nombre"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nombre</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Nombre de la empresa" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="timezone"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Zona Horaria</FormLabel>
                                        <FormControl>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Selecciona una zona horaria" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {catalogoTimezones.map((timezone) => (
                                                        <SelectItem key={timezone.value} value={timezone.value}>
                                                            {timezone.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="currency"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Moneda</FormLabel>
                                        <FormControl>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Selecciona una moneda" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {catalogoCurrencies.map((currency) => (
                                                        <SelectItem key={currency.value} value={currency.value}>
                                                            {currency.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="language"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Idioma</FormLabel>
                                        <FormControl>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Selecciona un idioma" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {catalogoLanguages.map((language) => (
                                                        <SelectItem key={language.value} value={language.value}>
                                                            {language.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Selectores de Mes y Día lado a lado */}
                            <FormField
                                control={form.control}
                                name="fiscal_year_start"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Inicio del Año Fiscal</FormLabel>
                                        <FormControl>
                                            <div className="grid grid-cols-2 gap-2">
                                                {/* Selector de Mes */}
                                                <Select
                                                    onValueChange={(value) => {
                                                        setMesSeleccionado(value);
                                                        // Si hay día seleccionado, actualizar el campo
                                                        if (diaSeleccionado) {
                                                            field.onChange(`${diaSeleccionado}-${value}`);
                                                        }
                                                    }}
                                                    value={mesSeleccionado}
                                                >
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue placeholder="Mes" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {catalogoMeses.map((mes) => (
                                                            <SelectItem key={mes.value} value={mes.value}>
                                                                {mes.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>

                                                {/* Selector de Día */}
                                                <Select
                                                    disabled={!mesSeleccionado}
                                                    onValueChange={(value) => {
                                                        setDiaSeleccionado(value);
                                                        // Combinar día y mes en formato DD-MM
                                                        if (mesSeleccionado) {
                                                            field.onChange(`${value}-${mesSeleccionado}`);
                                                        }
                                                    }}
                                                    value={diaSeleccionado}
                                                >
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue placeholder="Día" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {(() => {
                                                            const mesActual = catalogoMeses.find(m => m.value === mesSeleccionado);
                                                            const diasDisponibles = mesActual ? generarDias(mesActual.dias) : [];
                                                            return diasDisponibles.map((dia) => (
                                                                <SelectItem key={dia.value} value={dia.value}>
                                                                    {dia.label}
                                                                </SelectItem>
                                                            ));
                                                        })()}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                        {field.value && (
                                            <p className="text-sm text-muted-foreground">
                                                Fecha seleccionada: {field.value}
                                            </p>
                                        )}
                                    </FormItem>
                                )}
                            />

                            <div>
                                <FormField
                                    control={form.control}
                                    name="activa"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Estado</FormLabel>
                                            <FormControl>
                                                <div className="flex items-center space-x-2">
                                                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                                                    {field.value ? (
                                                        <span className="text-green-600 font-medium">Activa</span>
                                                    ) : (
                                                        <span className="text-red-600 font-medium">Inactiva</span>
                                                    )}
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </form>
                    </Form>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline" disabled={updateMutation.isPending}>
                            Cancelar
                        </Button>
                    </DialogClose>
                    <Button
                        type="submit"
                        disabled={updateMutation.isPending}
                        onClick={form.handleSubmit(onSubmit)}
                        variant={"save"}
                    >
                        {updateMutation.isPending ? (
                            <div className="flex items-center justify-center">
                                <ButtonLoader size="sm" />
                                <span className="ml-2">Actualizando...</span>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center">
                                <Edit className="w-4 h-4 mr-2" />
                                Actualizar entidad
                            </div>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
