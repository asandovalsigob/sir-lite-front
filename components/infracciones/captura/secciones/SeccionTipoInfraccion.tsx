"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
    FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConceptoInfraccion } from "@/interfaces/vehicular/infraccionInterfaces";
import { Car, User as UserIcon, UserRoundX, Badge as BadgeIcon, Search, CheckCircle2 } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { Oficial, Patrulla } from "@/interfaces/infraccionInterfaces";
import { BuscadorOficialModal } from "@/components/infracciones/captura/shared/BuscadorOficialModal";
import { BuscadorPatrullaModal } from "@/components/infracciones/captura/shared/BuscadorPatrullaModal";
import { DateTimePickerField } from "@/components/shared/DateTimePickerField";

interface TipoInfraccionBackend {
    idTipoInfraccion: string;
    codigo: string;
    nombre: string;
    descripcion: string;
    requiereVehiculo: boolean;
    activo: boolean;
    fechaCreacion: string;
    fechaUltimaActualizacion: string;
    idUsuarioCreacion: string;
    idUsuarioUltimaActualizacion: string | null;
}

interface SeccionTipoInfraccionProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    form: UseFormReturn<any>;
    tiposInfraccion: ConceptoInfraccion[] | TipoInfraccionBackend[];
}

export function SeccionTipoInfraccion({ form, tiposInfraccion }: SeccionTipoInfraccionProps) {
    const [modalOficialOpen, setModalOficialOpen] = useState(false);
    const [modalPatrullaOpen, setModalPatrullaOpen] = useState(false);
    const [oficialSeleccionado, setOficialSeleccionado] = useState<Oficial | null>(null);
    const [patrullaSeleccionada, setPatrullaSeleccionada] = useState<Patrulla | null>(null);

    // Al montar, inicializar desde los valores del formulario para persistir selección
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
        form.setValue("oficial", oficial);
        form.setValue("idOficial", oficial.idOficial);
        form.setValue("oficialNombre", `${oficial.nombre} ${oficial.apellidoPaterno} ${oficial.apellidoMaterno || ""}`);
        form.setValue("oficialNumeroPlaca", oficial.numeroPlaca || "");
    };

    const handleSelectPatrulla = (patrulla: Patrulla) => {
        setPatrullaSeleccionada(patrulla);
        form.setValue("patrulla", patrulla);
        form.setValue("idPatrulla", patrulla.idPatrulla);
        form.setValue("patrullaNumero", patrulla.numeroEconomico);
    };

    const tiposMultaNuevo = [
        { codigo: "VEICULAR", icon: Car },
        { codigo: "VEI-NO-INF", icon: UserRoundX },
        { codigo: "PEATONAL", icon: UserIcon },
    ]

    const getTipoMultaIcon = (codigo: string) => {
        const tipo = tiposMultaNuevo.find((tipo) => tipo.codigo === codigo);
        return tipo ? tipo.icon : UserIcon;
    }

    // Función para encontrar el tipo completo en el array
    const getTipoInfraccionCompleto = (codigo: string): TipoInfraccionBackend | ConceptoInfraccion | undefined => {
        return (tiposInfraccion as (TipoInfraccionBackend | ConceptoInfraccion)[]).find((tipo) => 'codigo' in tipo && tipo.codigo === codigo);
    }

    // Función para manejar el cambio de tipo de infracción
    const handleTipoInfraccionChange = (codigo: string) => {
        // Establecer el código en tipoMulta
        form.setValue("tipoMulta", codigo);

        // Buscar el tipo completo y establecer requiereVehiculo e idTipoInfraccion
        const tipoCompleto = getTipoInfraccionCompleto(codigo);
        if (tipoCompleto) {
            if ('requiereVehiculo' in tipoCompleto) {
                form.setValue("requiereVehiculo", tipoCompleto.requiereVehiculo);
            }
            if ('idTipoInfraccion' in tipoCompleto) {
                form.setValue("idTipoInfraccion", tipoCompleto.idTipoInfraccion);
            }
        }

        // Si es PEATONAL, limpiar todos los campos de vehículo
        if (codigo === "PEATONAL") {
            form.setValue("vehiculoId", undefined);
            form.setValue("idVehiculoInfraccion", null);
            form.setValue("vehiculoPlacas", "");
            form.setValue("vehiculoMarca", "");
            form.setValue("vehiculoSubmarca", "");
            form.setValue("vehiculoModelo", "");
            form.setValue("vehiculoAnio", undefined);
            form.setValue("vehiculoColor", "");
            form.setValue("vehiculoNumeroPermiso", "");
            form.setValue("vehiculoNumeroEconomico", "");
            form.setValue("vehiculoObservaciones", "");
            form.setValue("tipoVehiculo", undefined);
            form.setValue("tipoIdentificacion", undefined);
            form.setValue("selectedVehicle", undefined);
            form.setValue("selectedVehicleSource", undefined);
        }
    }

    return (
        <motion.div
            className="space-y-6"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
        >
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
            >
                <h3 className="text-lg font-semibold">Formato de Infracción</h3>
                <p className="text-sm text-muted-foreground">
                    Seleccione el formato de infracción que se aplicará
                </p>
            </motion.div>
            <motion.div
                className="flex flex-col gap-5 w-full"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.05 }}
            >
                {/* folioBoleta - Campo que escribe el usuario */}
                <div className="flex gap-5 flex-col sm:flex-row items-start w-full">
                    <FormField
                        control={form.control}
                        name="folioBoleta"
                        render={({ field }) => (
                            <FormItem className="w-full">
                                <FormLabel>Folio Boleta *</FormLabel>
                                <FormControl>
                                    <Input
                                        type="text"
                                        placeholder="Ingrese el folio de la boleta"
                                        className="h-14 font-bold w-full"
                                        value={field.value || ""}
                                        onChange={field.onChange}
                                        onBlur={field.onBlur}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {/* tipoMulta */}
                    <FormField
                        control={form.control}
                        name="tipoMulta"
                        render={({ field }) => (
                            <FormItem className="w-full">
                                <FormLabel>Tipo de Multa *</FormLabel>
                                <Select onValueChange={handleTipoInfraccionChange} value={field.value || ""}>
                                    <FormControl>
                                        <SelectTrigger size="md" className="transition-all duration-200 hover:border-primary/30 hover:shadow-sm hover:bg-accent/30">
                                            <SelectValue placeholder="Seleccione el tipo de multa" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {tiposInfraccion.map((tipo) => {
                                            const Icon = getTipoMultaIcon(tipo.codigo);
                                            return (
                                                <SelectItem
                                                    key={tipo.codigo}
                                                    value={tipo.codigo}
                                                    className="py-2 cursor-pointer group"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <Icon className="h-5 w-5 group-hover:text-primary-foreground" />
                                                        <div>
                                                            <div className="text-base font-bold group-hover:text-primary-foreground">{tipo.nombre}</div>
                                                            <p className="text-base group-hover:text-primary-foreground/60 text-wrap line-clamp-1">
                                                                {tipo.descripcion}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </SelectItem>
                                            );
                                        })}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>


                {/* fechaHora */}
                <FormField
                    control={form.control}
                    name="fechaHora"
                    render={({ field }) => (
                        <FormItem className="space-y-3">
                            <FormLabel className="text-base font-semibold">
                                Fecha y Hora <span className="text-destructive">*</span>
                            </FormLabel>
                            <FormControl>
                                <DateTimePickerField
                                    value={field.value}
                                    onChange={field.onChange}
                                    onBlur={field.onBlur}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </motion.div>

            {/* ============ SECCIÓN DE PERSONAL (Oficial y Patrulla) ============ */}
            <motion.div
                className="border-t pt-6 mt-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
            >
                <div className="mb-6">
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

                                        <AnimatePresence mode="wait">
                                            {oficialSeleccionado && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -10 }}
                                                    transition={{ duration: 0.2 }}
                                                >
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
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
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
                                    <Car className="h-4 w-4" />
                                    Patrulla *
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

                                        <AnimatePresence mode="wait">
                                            {patrullaSeleccionada && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -10 }}
                                                    transition={{ duration: 0.2 }}
                                                >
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
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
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
            </motion.div>
        </motion.div>
    );
}
