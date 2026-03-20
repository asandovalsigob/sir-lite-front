'use client';

import { useState } from "react";
import { Plus } from "lucide-react";
import { useForm } from 'react-hook-form';
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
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
} from '@/components/ui/form';
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createEmpresa } from "@/actions/empresaActions";
import { useToast } from "@/components/ui/use-toast";
import { ButtonLoader } from "@/components/shared/Loaders";
import { zodResolver } from "@hookform/resolvers/zod";
import { empresaSchema, type EmpresaFormData } from "@/schemas/empresaSchema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
    catalogoTimezones,
    catalogoCurrencies,
    catalogoLanguages,
    catalogoMeses,
    generarDias
} from "@/lib/utils";
import { useRouter } from "next/navigation";

interface CreateEmpresasProps {
    isAddModalOpen: boolean;
    setIsAddModalOpen: (open: boolean) => void;
}

export const CreateEmpresasModal = ({ isAddModalOpen, setIsAddModalOpen }: CreateEmpresasProps) => {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const router = useRouter();

    // Estados para manejar el mes y día seleccionados
    const [mesSeleccionado, setMesSeleccionado] = useState<string>('');
    const [diaSeleccionado, setDiaSeleccionado] = useState<string>('');

    const form = useForm<EmpresaFormData>({
        resolver: zodResolver(empresaSchema),
        defaultValues: {
            codigo: '',
            nombre: '',
            tipo: '',
            timezone: '',
            currency: '',
            language: '',
            fiscal_year_start: '',
            activa: true
        }
    });

    // Mutation para crear empresa
    const createMutation = useMutation({
        mutationFn: (payload: {
            codigo: string;
            nombre: string;
            tipo: string;
            configuracion: {
                timezone: string;
                currency: string;
                language: string;
                fiscal_year_start: string;
            };
            activa: boolean;
        }) => createEmpresa(payload),
        onSuccess: (result) => {
            if (result.error) {
                toast({
                    title: 'Error',
                    description: result.message,
                    variant: 'destructive',
                });
            } else {
                toast({
                    title: 'Entidad creada',
                    description: result.message,
                });
                queryClient.invalidateQueries({ queryKey: ['empresas'] });
                form.reset();
                setMesSeleccionado('');
                setDiaSeleccionado('');
                setIsAddModalOpen(false);
            }
            router.refresh();
        },
        onError: () => {
            toast({
                title: 'Error',
                description: 'Ocurrió un error al crear la entidad.',
                variant: 'destructive',
            });
        }
    });

    const onSubmit = (data: EmpresaFormData) => {
        const payload = {
            codigo: data.codigo,
            nombre: data.nombre,
            tipo: data.tipo,
            configuracion: {
                timezone: data.timezone,
                currency: data.currency,
                language: data.language,
                fiscal_year_start: data.fiscal_year_start
            },
            activa: data.activa
        };

        createMutation.mutate(payload);
    };

    return (
        <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
                <Button onClick={() => setIsAddModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Agregar Entidad
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Crear Nueva Entidad</DialogTitle>
                    <DialogDescription>
                        Complete todos los campos requeridos para crear una nueva entidad.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="sm:space-y-2 grid grid-cols-1 sm:grid-cols-2 gap-4"
                        >
                            <FormField
                                control={form.control}
                                name="codigo"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Código</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Ingrese el código" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="nombre"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nombre</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Ingrese el nombre" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="tipo"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tipo</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Ingrese el tipo de la entidad" {...field} />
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
                                                    <SelectValue placeholder="Selecciona una zona Moneda" />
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
                                                        // Reset día cuando cambia el mes
                                                        setDiaSeleccionado('');
                                                        // Si hay día seleccionado, mantener el formato DD-MM
                                                        if (diaSeleccionado) {
                                                            field.onChange(`${diaSeleccionado}-${value}`);
                                                        } else {
                                                            field.onChange('');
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
                        <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button
                        type="submit"
                        disabled={createMutation.isPending}
                        onClick={form.handleSubmit(onSubmit)}
                        variant={"save"}
                    >
                        {createMutation.isPending ? (
                            <div className="flex items-center justify-center">
                                <ButtonLoader size="sm" />
                                <span className="ml-2">Creando...</span>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center">
                                <Plus className="w-4 h-4 mr-2" />
                                Crear entidad
                            </div>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog >
    );
};
