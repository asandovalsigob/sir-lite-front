"use client";

import { useState, useEffect } from "react";
import { UseFormReturn } from "react-hook-form";
import {
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge as BadgeIcon, Car as CarIcon, Search, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Oficial, Patrulla } from "@/interfaces/infraccionInterfaces";
import { BuscadorOficialModal } from "../shared/BuscadorOficialModal";
import { BuscadorPatrullaModal } from "../shared/BuscadorPatrullaModal";

interface SeccionPersonalProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    form: UseFormReturn<any>;
}

export function SeccionPersonal({ form }: SeccionPersonalProps) {
    const [modalOficialOpen, setModalOficialOpen] = useState(false);
    const [modalPatrullaOpen, setModalPatrullaOpen] = useState(false);
    const [oficialSeleccionado, setOficialSeleccionado] = useState<Oficial | null>(null);
    const [patrullaSeleccionada, setPatrullaSeleccionada] = useState<Patrulla | null>(null);

    // Al montar, inicializar desde los valores del formulario para persistir selección
    // Esto permite que al cambiar de pestaña (unmount/remount) la selección persista.
    // Usamos getValues porque este componente es client-side.
    useEffect(() => {
        try {
            const oficialFromForm = form.getValues("oficial") as Oficial | undefined;
            if (oficialFromForm) {
                setOficialSeleccionado(oficialFromForm);
            }
            const patrullaFromForm = form.getValues("patrulla") as Patrulla | undefined;
            if (patrullaFromForm) {
                setPatrullaSeleccionada(patrullaFromForm);
            }
        } catch {
            // noop
        }
    }, [form]);

    const handleSelectOficial = (oficial: Oficial) => {
        setOficialSeleccionado(oficial);
        // Guardar también el objeto completo en el formulario para persistencia
        form.setValue("oficial", oficial);
        form.setValue("idOficial", oficial.idOficial);
        form.setValue("oficialNombre", `${oficial.nombre} ${oficial.apellidoPaterno} ${oficial.apellidoMaterno || ""}`);
        form.setValue("oficialNumeroPlaca", oficial.numeroPlaca || "");
    };

    const handleSelectPatrulla = (patrulla: Patrulla) => {
        setPatrullaSeleccionada(patrulla);
        // Guardar objeto completo en formulario para persistencia
        form.setValue("patrulla", patrulla);
        form.setValue("idPatrulla", patrulla.idPatrulla);
        form.setValue("patrullaNumero", patrulla.numeroEconomico);
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold">Personal Asignado</h3>
                <p className="text-sm text-muted-foreground">
                    Oficial y patrulla que registran la infracción
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Oficial */}
                <FormField
                    control={form.control}
                    name="idOficial"
                    render={() => (
                        <FormItem className="flex flex-col">
                            <FormLabel className="flex items-center gap-2">
                                <BadgeIcon className="h-4 w-4" />
                                Oficial *
                            </FormLabel>
                            <FormControl>
                                <div className="space-y-3">
                                    <Button
                                        type="button"
                                        onClick={() => setModalOficialOpen(true)}
                                        className="w-full justify-start"
                                    >
                                        <Search className="mr-2 h-4 w-4" />
                                        {oficialSeleccionado ? "Cambiar oficial" : "Buscar oficial"}
                                    </Button>

                                    {oficialSeleccionado && (
                                        <Card className="p-3 bg-primary/5 border-primary/20">
                                            <div className="flex items-center gap-3">
                                                <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium truncate">
                                                        {oficialSeleccionado.nombre} {oficialSeleccionado.apellidoPaterno}{" "}
                                                        {oficialSeleccionado.apellidoMaterno}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        Placa: {oficialSeleccionado.numeroPlaca}
                                                    </p>
                                                </div>
                                                <Badge variant="default">Seleccionado</Badge>
                                            </div>
                                        </Card>
                                    )}
                                </div>
                            </FormControl>
                            <FormDescription>
                                Oficial que levanta la infracción
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* Patrulla */}
                <FormField
                    control={form.control}
                    name="idPatrulla"
                    render={() => (
                        <FormItem className="flex flex-col">
                            <FormLabel className="flex items-center gap-2">
                                <CarIcon className="h-4 w-4" />
                                Patrulla (opcional)
                            </FormLabel>
                            <FormControl>
                                <div className="space-y-3">
                                    <Button
                                        type="button"
                                        onClick={() => setModalPatrullaOpen(true)}
                                        className="w-full justify-start h-auto "
                                    >
                                        <Search className="mr-2 h-4 w-4" />
                                        {patrullaSeleccionada ? "Cambiar patrulla" : "Buscar patrulla"}
                                    </Button>

                                    {patrullaSeleccionada && (
                                        <Card className="p-3 bg-primary/5 border-primary/20">
                                            <div className="flex items-center gap-3">
                                                <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium truncate">
                                                        {patrullaSeleccionada.numeroEconomico} - {patrullaSeleccionada.marca}{" "}
                                                        {patrullaSeleccionada.modelo}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        Placas: {patrullaSeleccionada.placas}
                                                    </p>
                                                </div>
                                                <Badge variant="default">Seleccionada</Badge>
                                            </div>
                                        </Card>
                                    )}
                                </div>
                            </FormControl>
                            <FormDescription>
                                Unidad utilizada para el operativo
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            {/* Modales */}
            <BuscadorOficialModal
                open={modalOficialOpen}
                onOpenChange={setModalOficialOpen}
                onSelectOficial={handleSelectOficial}
                oficialSeleccionado={oficialSeleccionado || undefined}
            />
            <BuscadorPatrullaModal
                open={modalPatrullaOpen}
                onOpenChange={setModalPatrullaOpen}
                onSelectPatrulla={handleSelectPatrulla}
                patrullaSeleccionada={patrullaSeleccionada || undefined}
            />
        </div>
    );
}
