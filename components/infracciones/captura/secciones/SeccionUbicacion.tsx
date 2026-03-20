"use client";

import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "motion/react";
import {
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DireccionInfraccion } from "@/interfaces/infraccionInterfaces";
import { Flag, Globe, Hash, Home, Map, MapPin, Trash2, Search, Loader2, CheckCircle2 } from "lucide-react";
import { useState, useEffect } from "react";
import { UseFormReturn } from "react-hook-form";
import { MapaBuscadorDireccion } from "../shared/MapaBuscadorDireccion";
import { getCodigoPostal } from "@/actions/codigosPostalesActions";
import { CodigoPostal } from "@/interfaces/codigosPostalesinterface";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createDireccionInfraccion, CreateDireccionInfraccionPayload, updateDireccionInfraccion, UpdateDireccionInfraccionPayload } from "@/actions/direccionesInfraccionesActions";

interface SeccionUbicacionProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    form: UseFormReturn<any>;
}

export function SeccionUbicacion({ form }: SeccionUbicacionProps) {
    const [showMapa, setShowMapa] = useState(false);
    const [resultadosCP, setResultadosCP] = useState<CodigoPostal[]>([]);
    const [coloniaSeleccionada, setColoniaSeleccionada] = useState<CodigoPostal | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [direccionGuardada, setDireccionGuardada] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [lastSavedValues, setLastSavedValues] = useState<Record<string, string>>({});

    // Restaurar colonia seleccionada desde el form al montar (persistencia entre tabs)
    useEffect(() => {
        try {
            const saved = form.getValues("selectedColonia") as CodigoPostal | undefined;
            if (saved) setColoniaSeleccionada(saved);

            // Verificar si ya hay un idDireccionInfraccion guardado (IGUAL A SECCION PERSONAL)
            const idDireccion = form.getValues("idDireccionInfraccion");
            const ubicacionTexto = form.getValues("ubicacionTexto");
            if (idDireccion) {
                console.log("✅ Restaurando dirección guardada con ID:", idDireccion);
                console.log("📍 ubicacionTexto:", ubicacionTexto);
                setDireccionGuardada(true);
                
                // Guardar valores iniciales para detectar cambios
                setLastSavedValues({
                    calle: form.getValues("calle") || "",
                    numeroExterior: form.getValues("numeroExterior") || "",
                    numeroInterior: form.getValues("numeroInterior") || "",
                    entreCalle1: form.getValues("entreCalle1") || "",
                    entreCalle2: form.getValues("entreCalle2") || "",
                    colonia: form.getValues("colonia") || "",
                    municipio: form.getValues("municipio") || "",
                    estado: form.getValues("estado") || "",
                    codigoPostal: form.getValues("codigoPostal") || "",
                    referencias: form.getValues("referencias") || "",
                });
            }
        } catch {
            // noop
        }
    }, [form]);

    // Detectar cambios en los campos de dirección
    useEffect(() => {
        if (!direccionGuardada) {
            setHasChanges(false);
            return;
        }

        const currentValues = {
            calle: form.watch("calle") || "",
            numeroExterior: form.watch("numeroExterior") || "",
            numeroInterior: form.watch("numeroInterior") || "",
            entreCalle1: form.watch("entreCalle1") || "",
            entreCalle2: form.watch("entreCalle2") || "",
            colonia: form.watch("colonia") || "",
            municipio: form.watch("municipio") || "",
            estado: form.watch("estado") || "",
            codigoPostal: form.watch("codigoPostal") || "",
            referencias: form.watch("referencias") || "",
        };

        const changed = JSON.stringify(currentValues) !== JSON.stringify(lastSavedValues);
        setHasChanges(changed);
    }, [direccionGuardada, form, lastSavedValues]);


    // Observar campos relevantes para decidir si mostrar el botón "Limpiar ubicación"
    const watchedFields = form.watch([
        "ubicacionTexto",
        "latitud",
        "longitud",
        "calle",
        "numeroInterior",
        "numeroExterior",
        "entreCalle1",
        "entreCalle2",
        "colonia",
        "municipio",
        "estado",
        "codigoPostal",
    ]);

    const showLimpiar = Array.isArray(watchedFields)
        ? watchedFields.some((v) => v !== undefined && v !== null && String(v).trim() !== "")
        : (watchedFields !== undefined && watchedFields !== null && String(watchedFields).trim() !== "");

    type LocalDireccion = Partial<DireccionInfraccion> & {
        numeroInterior?: string;
        entreCalle1?: string;
        entreCalle2?: string;
    };

    type MapaDireccionProps = Partial<DireccionInfraccion> & {
        numeroInterior?: string;
        entreCalle1?: string;
        entreCalle2?: string;
    };

    const handleDireccionFromMapa = (direccion: LocalDireccion) => {
        // Actualizar campos del formulario con la dirección del mapa
        const partes: string[] = [];
        if (direccion.calle) {
            let calleCompleta = direccion.calle;
            if (direccion.numeroExterior) {
                calleCompleta += ` #${direccion.numeroExterior}`;
            }
            partes.push(calleCompleta);
        }
        if (direccion.numeroInterior) partes.push(`Int. ${direccion.numeroInterior}`);
        if (direccion.entreCalle1 || direccion.entreCalle2) partes.push(`${direccion.entreCalle1 || ""}${direccion.entreCalle1 && direccion.entreCalle2 ? ' y ' : ''}${direccion.entreCalle2 || ""}`);
        if (direccion.colonia) partes.push(direccion.colonia);
        if (direccion.municipio) partes.push(direccion.municipio);
        if (direccion.estado) partes.push(direccion.estado);

        const ubicacionTexto = partes.join(", ");
        form.setValue("ubicacionTexto", ubicacionTexto);

        // Validar y guardar coordenadas solo si son números válidos
        if (typeof direccion.latitud === 'number' && !isNaN(direccion.latitud)) {
            form.setValue("latitud", direccion.latitud);
        }
        if (typeof direccion.longitud === 'number' && !isNaN(direccion.longitud)) {
            form.setValue("longitud", direccion.longitud);
        }

        form.setValue("calle", direccion.calle);
        form.setValue("numeroInterior", direccion.numeroInterior || "");
        form.setValue("numeroExterior", direccion.numeroExterior);
        form.setValue("entreCalle1", direccion.entreCalle1 || "");
        form.setValue("entreCalle2", direccion.entreCalle2 || "");
        form.setValue("colonia", direccion.colonia);
        form.setValue("municipio", direccion.municipio);
        form.setValue("estado", direccion.estado);
        form.setValue("codigoPostal", direccion.codigoPostal);
    };

    const handleLimpiarUbicacion = () => {
        // Limpiar campos de dirección y coordenadas
        form.setValue("ubicacionTexto", "");
        form.setValue("latitud", undefined);
        form.setValue("longitud", undefined);
        form.setValue("calle", "");
        form.setValue("numeroInterior", "");
        form.setValue("numeroExterior", "");
        form.setValue("entreCalle1", "");
        form.setValue("entreCalle2", "");
        form.setValue("colonia", "");
        form.setValue("municipio", "");
        form.setValue("estado", "");
        form.setValue("codigoPostal", "");
        form.setValue("referencias", "");
        form.setValue("idDireccionInfraccion", "");
        setShowMapa(false);
        setDireccionGuardada(false);
        setHasChanges(false);
        setLastSavedValues({});
        console.log("Ubicación limpiada");
    };

    const llenarCamposDesdeCP = (registro: CodigoPostal) => {
        form.setValue("colonia", registro.d_asenta);
        form.setValue("municipio", registro.D_mnpio);
        form.setValue("estado", registro.d_estado);
        // Guardar el objeto seleccionado para persistencia UI
        form.setValue("selectedColonia", registro);
        // form.setValue("codigoPostal", registro.d_codigo);
    };


    const handleBuscarCodigoPostal = async () => {
        const cp = form.getValues("codigoPostal")?.trim();
        if (!cp) return toast.warning("Ingresa un código postal");

        const res = await getCodigoPostal(`${cp}`);

        if (res.error) {
            toast.warning(res.message);
            setResultadosCP([]);
            setColoniaSeleccionada(null);
            return;
        }

        setResultadosCP(res.data!);

        if (res.data!.length === 1) {
            setColoniaSeleccionada(res.data![0]);
            llenarCamposDesdeCP(res.data![0]);
        } else {
            setColoniaSeleccionada(null);
        }
    };

    // Función para guardar la dirección y obtener el idDireccionInfraccion
    const handleGuardarDireccion = async () => {
        try {
            // Validar campos requeridos según el API
            const calle = form.getValues("calle");
            const colonia = form.getValues("colonia");
            const municipio = form.getValues("municipio");
            const estado = form.getValues("estado");
            const codigoPostal = form.getValues("codigoPostal");

            if (!calle || !calle.trim()) {
                toast.error("La calle es requerida");
                return;
            }

            if (!colonia || !colonia.trim()) {
                toast.error("La colonia es requerida");
                return;
            }

            if (!municipio || !municipio.trim()) {
                toast.error("El municipio es requerido");
                return;
            }

            if (!estado || !estado.trim()) {
                toast.error("El estado es requerido");
                return;
            }

            setIsCreating(true);

            // Verificar si ya existe una dirección guardada
            const idDireccionExistente = form.getValues("idDireccionInfraccion");

            if (idDireccionExistente && hasChanges) {
                // ACTUALIZAR dirección existente
                console.log("📝 Actualizando dirección existente:", idDireccionExistente);

                const updatePayload: UpdateDireccionInfraccionPayload = {
                    calle: calle,
                    numeroExterior: form.getValues("numeroExterior") || undefined,
                    colonia: colonia,
                    municipio: municipio,
                    estado: estado,
                    codigoPostal: codigoPostal,
                    entreCalle1: form.getValues("entreCalle1") || undefined,
                    entreCalle2: form.getValues("entreCalle2") || undefined,
                    referencias: form.getValues("referencias") || undefined,
                };

                console.log("📦 Payload de actualización:", updatePayload);

                const response = await updateDireccionInfraccion(idDireccionExistente, updatePayload);

                if (response.success && response.data?.idDireccionInfraccion) {
                    // Actualizar valores guardados
                    const newSavedValues = {
                        calle: calle,
                        numeroExterior: form.getValues("numeroExterior") || "",
                        numeroInterior: form.getValues("numeroInterior") || "",
                        entreCalle1: form.getValues("entreCalle1") || "",
                        entreCalle2: form.getValues("entreCalle2") || "",
                        colonia: colonia,
                        municipio: municipio,
                        estado: estado,
                        codigoPostal: codigoPostal,
                        referencias: form.getValues("referencias") || "",
                    };
                    setLastSavedValues(newSavedValues);
                    setHasChanges(false);

                    // Actualizar ubicacionTexto
                    const partes: string[] = [];
                    if (calle) {
                        let calleCompleta = calle;
                        if (form.getValues("numeroExterior")) {
                            calleCompleta += ` #${form.getValues("numeroExterior")}`;
                        }
                        partes.push(calleCompleta);
                    }
                    if (form.getValues("numeroInterior")) partes.push(`Int. ${form.getValues("numeroInterior")}`);
                    if (form.getValues("entreCalle1") || form.getValues("entreCalle2")) {
                        const e1 = form.getValues("entreCalle1") || "";
                        const e2 = form.getValues("entreCalle2") || "";
                        partes.push(`${e1}${e1 && e2 ? ' y ' : ''}${e2}`);
                    }
                    if (colonia) partes.push(colonia);
                    if (municipio) partes.push(municipio);
                    if (estado) partes.push(estado);

                    const ubicacionTexto = partes.join(", ");
                    form.setValue("ubicacionTexto", ubicacionTexto);

                    console.log("✅ Dirección actualizada correctamente");
                    console.log("📝 ubicacionTexto actualizado:", ubicacionTexto);

                    toast.success("Dirección actualizada exitosamente");
                } else {
                    throw new Error(response.message || "No se pudo actualizar la dirección");
                }

            } else if (!idDireccionExistente) {
                // CREAR nueva dirección
                console.log("📤 Creando nueva dirección");

                const createPayload: CreateDireccionInfraccionPayload = {
                    calle: calle,
                    numeroExterior: form.getValues("numeroExterior") || undefined,
                    colonia: colonia,
                    municipio: municipio,
                    estado: estado,
                    codigoPostal: codigoPostal,
                    entreCalle1: form.getValues("entreCalle1") || undefined,
                    entreCalle2: form.getValues("entreCalle2") || undefined,
                    referencias: form.getValues("referencias") || undefined,
                    idUsuarioCreacion: "", // Se sobrescribe con el usuario actual en la acción
                };

                console.log("📦 Payload de creación:", createPayload);

                const response = await createDireccionInfraccion(createPayload);

                if (response.success && response.data?.idDireccionInfraccion) {
                    const idDireccion = response.data.idDireccionInfraccion;

                    console.log("✅ Respuesta exitosa:", response);
                    console.log("📍 ID Dirección recibido:", idDireccion);

                    // Guardar el objeto completo de la dirección + el ID
                    form.setValue("selectedDireccion", response.data);
                    form.setValue("idDireccionInfraccion", idDireccion);

                    // Guardar valores para detectar cambios futuros
                    const newSavedValues = {
                        calle: calle,
                        numeroExterior: form.getValues("numeroExterior") || "",
                        numeroInterior: form.getValues("numeroInterior") || "",
                        entreCalle1: form.getValues("entreCalle1") || "",
                        entreCalle2: form.getValues("entreCalle2") || "",
                        colonia: colonia,
                        municipio: municipio,
                        estado: estado,
                        codigoPostal: codigoPostal,
                        referencias: form.getValues("referencias") || "",
                    };
                    setLastSavedValues(newSavedValues);

                    // Construir y guardar ubicacionTexto
                    const partes: string[] = [];
                    if (calle) {
                        let calleCompleta = calle;
                        if (form.getValues("numeroExterior")) {
                            calleCompleta += ` #${form.getValues("numeroExterior")}`;
                        }
                        partes.push(calleCompleta);
                    }
                    if (form.getValues("numeroInterior")) partes.push(`Int. ${form.getValues("numeroInterior")}`);
                    if (form.getValues("entreCalle1") || form.getValues("entreCalle2")) {
                        const e1 = form.getValues("entreCalle1") || "";
                        const e2 = form.getValues("entreCalle2") || "";
                        partes.push(`${e1}${e1 && e2 ? ' y ' : ''}${e2}`);
                    }
                    if (colonia) partes.push(colonia);
                    if (municipio) partes.push(municipio);
                    if (estado) partes.push(estado);

                    const ubicacionTexto = partes.join(", ");
                    form.setValue("ubicacionTexto", ubicacionTexto);

                    console.log("📝 Objeto dirección guardado:", response.data);
                    console.log("📝 ID guardado en form state:", form.getValues("idDireccionInfraccion"));
                    console.log("📝 ubicacionTexto construido:", ubicacionTexto);

                    setDireccionGuardada(true);
                    toast.success("Dirección guardada exitosamente");
                } else {
                    throw new Error(response.message || "No se recibió ID de dirección");
                }
            } else {
                // No hay cambios que guardar
                toast.info("No hay cambios para guardar");
            }
        } catch (error) {
            console.error("Error al guardar/actualizar dirección:", error);
            toast.error(error instanceof Error ? error.message : "Error al procesar la dirección");
        } finally {
            setIsCreating(false);
        }
    };



    return (
        <motion.div 
            className="space-y-6"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
        >
            <div className="flex flex-row sm:flex-col  justify-between">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.05 }}
                >
                    <h3 className="text-lg font-semibold">Ubicación de la Infracción</h3>
                    <p className="text-sm text-muted-foreground">
                        Especifique dónde ocurrió la infracción
                    </p>
                </motion.div>
                <motion.div 
                    className="flex justify-end-safe gap-2 mt-4 sm:w-full"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                >
                    {showLimpiar && (
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleLimpiarUbicacion}
                            className="sm:w-1/3"
                        >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Limpiar ubicación
                        </Button>
                    )}
                    <Button
                        type="button"
                        onClick={() => setShowMapa(true)}
                        className="sm:w-1/3"
                    >
                        <Map className="h-4 w-4 mr-2" />
                        Seleccionar en Mapa
                    </Button>
                    {/* Botón para guardar dirección */}
                    {showLimpiar && (
                        <Button
                            type="button"
                            onClick={handleGuardarDireccion}
                            disabled={isCreating || (direccionGuardada && !hasChanges)}
                            variant={direccionGuardada && !hasChanges ? "outline" : "save"}
                            className="sm:w-1/3"
                        >
                            {isCreating ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    {direccionGuardada ? "Actualizando..." : "Guardando..."}
                                </>
                            ) : direccionGuardada && !hasChanges ? (
                                <>
                                    <CheckCircle2 className="h-4 w-4 mr-2" />
                                    Dirección guardada
                                </>
                            ) : direccionGuardada && hasChanges ? (
                                <>
                                    <MapPin className="h-4 w-4 mr-2" />
                                    Actualizar dirección
                                </>
                            ) : (
                                <>
                                    <MapPin className="h-4 w-4 mr-2" />
                                    Guardar dirección
                                </>
                            )}
                        </Button>
                    )}
                </motion.div>
            </div>

            {/* Alerta si la dirección ya fue guardada */}
            <AnimatePresence mode="wait">
            {direccionGuardada && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                >
                <div className="p-4 border rounded-lg bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800\">
                    <div className="flex items-start gap-3\">
                        <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                            <p className="font-medium text-green-800 dark:text-green-200">
                                {form.getValues("ubicacionTexto")?.includes("⚠️")
                                    ? "Dirección registrada (datos limitados)"
                                    : "Dirección guardada exitosamente"}
                            </p>
                            <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                                {form.getValues("ubicacionTexto")?.includes("⚠️")
                                    ? "Esta infracción tiene una dirección asociada, pero los datos detallados no están disponibles para edición. Puede capturar una nueva dirección si es necesario."
                                    : "La dirección ha sido registrada y está lista para asociarse con la infracción."}
                            </p>
                        </div>
                    </div>
                </div>
                </motion.div>
            )}
            </AnimatePresence>

            {/* Campos detallados de dirección */}
            <motion.div 
                className="grid grid-cols-1 md:grid-cols-2 gap-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.15 }}
            >

                {/* Código Postal con botón de búsqueda (primero) */}
                <div className="flex items-center gap-2">
                    <FormField
                        control={form.control}
                        name="codigoPostal"
                        render={({ field }) => (
                            <FormItem className="flex-1">
                                <FormLabel className="flex items-center gap-2"><Hash className="h-4 w-4 text-muted-foreground" />Código Postal</FormLabel>
                                <FormControl>
                                    <Input {...field} value={field.value ?? ""} placeholder="Ingrese código postal" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <Button
                        type="button"
                        onClick={() => handleBuscarCodigoPostal()}
                        className="h-10 self-end"
                    >
                        <Search className="h-4 w-4 mr-2" />
                        Buscar
                    </Button>


                </div>
                {resultadosCP.length > 1 ? (
                    <div className="mt-2">
                        <FormField
                            control={form.control}
                            name="colonia"
                            render={() => (
                                <FormItem>
                                    <FormLabel>Seleccione la Colonia</FormLabel>
                                    <FormControl>
                                        <Select
                                            value={coloniaSeleccionada?.d_asenta || ""}
                                            onValueChange={(val) => {
                                                const seleccionado = resultadosCP.find(r => r.d_asenta === val);
                                                if (seleccionado) {
                                                    setColoniaSeleccionada(seleccionado);
                                                    llenarCamposDesdeCP(seleccionado);
                                                    form.setValue("colonia", seleccionado.d_asenta);
                                                }
                                            }}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="-- Seleccione --" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {resultadosCP.map((r, i) => (
                                                    <SelectItem key={i} value={r.d_asenta}>
                                                        {r.d_asenta} ({r.d_tipo_asenta})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </div>
                ) : (
                    <div></div>
                )}
                <FormField
                    control={form.control}
                    name="calle"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" />Calle</FormLabel>
                            <FormControl>
                                <Input {...field} value={field.value ?? ""} placeholder="Ingrese la calle" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="numeroInterior"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="flex items-center gap-2"><Hash className="h-4 w-4 text-muted-foreground" />Número Interior</FormLabel>
                            <FormControl>
                                <Input {...field} value={field.value ?? ""} placeholder="Ingrese número interior" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="numeroExterior"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="flex items-center gap-2"><Hash className="h-4 w-4 text-muted-foreground" />Número Exterior</FormLabel>
                            <FormControl>
                                <Input {...field} value={field.value ?? ""} placeholder="Ingrese número exterior" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="entreCalle1"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="flex items-center gap-2"><Globe className="h-4 w-4 text-muted-foreground" />Entre calle 1</FormLabel>
                            <FormControl>
                                <Input {...field} value={field.value ?? ""} placeholder="Ingrese la calle" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="entreCalle2"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="flex items-center gap-2"><Globe className="h-4 w-4 text-muted-foreground" />Entre calle 2</FormLabel>
                            <FormControl>
                                <Input {...field} value={field.value ?? ""} placeholder="Ingrese la calle" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />


                <FormField
                    control={form.control}
                    name="colonia"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="flex items-center gap-2"><Home className="h-4 w-4 text-muted-foreground" />Colonia</FormLabel>
                            <FormControl>
                                <Input {...field} value={field.value ?? ""} placeholder="Ingrese colonia" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="municipio"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" />Municipio / Alcaldía</FormLabel>
                            <FormControl>
                                <Input {...field} value={field.value ?? ""} placeholder="Ingrese municipio o alcaldía" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="estado"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel className="flex items-center gap-2"><Flag className="h-4 w-4 text-muted-foreground" />Estado</FormLabel>
                            <FormControl>
                                <Input {...field} value={field.value ?? ""} placeholder="Ingrese estado" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

            </motion.div>

            {/* Campo de referencias (ancho completo) */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
            >
            <FormField
                control={form.control}
                name="referencias"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            Referencias
                        </FormLabel>
                        <FormControl>
                            <Textarea
                                {...field}
                                value={field.value ?? ""}
                                placeholder="Ingrese referencias adicionales para localizar la dirección"
                                rows={3}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            </motion.div>




            {/* Modal del mapa */}
            <AnimatePresence>
            {showMapa && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                >
                <MapaBuscadorDireccion
                    direccion={(
                        {
                            latitud: form.watch("latitud"),
                            longitud: form.watch("longitud"),
                            calle: form.watch("calle"),
                            numeroExterior: form.watch("numeroExterior"),
                            numeroInterior: form.watch("numeroInterior"),
                            entreCalle1: form.watch("entreCalle1"),
                            entreCalle2: form.watch("entreCalle2"),
                            colonia: form.watch("colonia"),
                            municipio: form.watch("municipio"),
                            estado: form.watch("estado"),
                            codigoPostal: form.watch("codigoPostal"),
                        } as MapaDireccionProps
                    )}
                    onDireccionChange={handleDireccionFromMapa}
                    onClose={() => setShowMapa(false)}
                />
                </motion.div>
            )}
            </AnimatePresence>
        </motion.div>
    );
}
