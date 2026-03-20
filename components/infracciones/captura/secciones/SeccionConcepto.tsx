"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "motion/react";
import {
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Plus, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { UseFormReturn } from "react-hook-form";
import { BuscadorConceptoModal } from "../shared/BuscadorConceptoModal";
import { Input } from "@/components/ui/input";
import { IGetConceptoAdeudoResponse } from "@/interfaces/conceptosAdeudoInterfaces";

interface SeccionConceptoProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    form: UseFormReturn<any>;
    conceptosAdeudo: IGetConceptoAdeudoResponse[]; // Catálogo de conceptos de adeudo
    valorUmaVigente?: number; // Valor vigente de la UMA (se obtiene del servicio de Valores UMA)
}

export function SeccionConcepto({ form, conceptosAdeudo, valorUmaVigente = 113.14 }: SeccionConceptoProps) {
    const [modalConceptoOpen, setModalConceptoOpen] = useState(false);
    const [umaValues, setUmaValues] = useState<Record<string, { umaAplicada: number; usaMinima?: boolean }>>({});
    const tieneMalComportamiento = form.watch("tieneMalComportamiento");
    const tienePruebaAireAspirado = form.watch("pruebaAireAspirado");
    const conceptosIds: string[] = form.watch("conceptos") || [];
    const umaValuesFromForm = form.watch("umaValues") || {};

    // Validar que el input esté dentro del rango permitido
    const isValidUmaValue = (value: number, minValue: number, maxValue: number): boolean => {
        const isValid = value >= minValue && value <= maxValue;
        return isValid;
    };

    // =============== FILTRAR CONCEPTOS VIGENTES Y CON UMA CONFIGURADA ====================
    // Solo mostrar conceptos vigentes y que tengan configurados los valores de UMA
    const conceptosDisponibles = conceptosAdeudo.filter((concepto) => {
        // Debe estar vigente
        if (!concepto.vigente) return false;

        // Debe tener configurados los valores de UMA (si todos son nulos, excluir)
        const tieneUmaMinimo = concepto.umaMinimo !== null && concepto.umaMinimo !== undefined;
        const tieneUmaMaximo = concepto.umaMaximo !== null && concepto.umaMaximo !== undefined;
        const tieneEsCaptura = concepto.es_capturable !== null && concepto.es_capturable !== undefined;

        return tieneUmaMinimo || tieneUmaMaximo || tieneEsCaptura;
    });

    // =============== INICIALIZAR umaValues DESDE EL FORM AL MONTAR ====================
    useEffect(() => {
        if (Object.keys(umaValuesFromForm).length > 0 && Object.keys(umaValues).length === 0) {
            setUmaValues(umaValuesFromForm);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // =============== SINCRONIZAR umaValues CON EL FORMULARIO ====================
    // Cada vez que cambien los umaValues, actualizar el campo en el formulario
    useEffect(() => {
        form.setValue("umaValues", umaValues);
    }, [umaValues, form]);

    // Obtener los conceptos de adeudo completos a partir de los IDs seleccionados
    // Solo usar conceptos que están en la lista disponible (filtrados)
    const conceptosSeleccionados = conceptosIds
        .map((id) => conceptosDisponibles.find((c) => c.idConcepto === Number(id)))
        .filter((c): c is IGetConceptoAdeudoResponse => c !== undefined);

    // Calcular totales basados en conceptos de adeudo
    // El monto se calcula: UMA Aplicada * valorUmaVigente
    const totalMontoCalculado = conceptosSeleccionados.reduce((sum, concepto) => {
        const config = umaValues[concepto.idConcepto];

        // Determinar la UMA a usar según la configuración del concepto
        let umaAplicada = 0;
        if (concepto.es_capturable) {
            // Modo editable (es_capturable = true): usar el valor del input o el mínimo por defecto
            umaAplicada = config?.umaAplicada ?? (Number(concepto.umaMinimo) || 0);
        } else {
            // Modo radio (es_capturable = false): usar min o max según selección
            const usaMinima = config?.usaMinima ?? true;
            umaAplicada = usaMinima
                ? (Number(concepto.umaMinimo) || 0)
                : (Number(concepto.umaMaximo) || 0);
        }

        const montoDelConcepto = umaAplicada * valorUmaVigente;
        return sum + montoDelConcepto;
    }, 0);

    const handleSelectTipoInfraccion = (concepto: IGetConceptoAdeudoResponse) => {
        const conceptosActuales = form.getValues("conceptos") || [];
        const idConcepto = concepto.idConcepto;

        // Simplemente agregar el concepto (sin validar duplicados)
        // El backend se encargará de manejar duplicados
        if (!conceptosActuales.includes(idConcepto)) {
            form.setValue("conceptos", [...conceptosActuales, idConcepto]);

            // Inicializar configuración de UMA para este concepto
            const nuevoUmaConfig = {
                umaAplicada: Number(concepto.umaMinimo) || 0,
                usaMinima: true,
            };

            setUmaValues((prev) => ({
                ...prev,
                [idConcepto]: nuevoUmaConfig,
            }));
        }
    };

    const handleRemoveTipoInfraccion = (idConcepto: number) => {
        const conceptosActuales = form.getValues("conceptos") || [];
        const conceptosActualizados = conceptosActuales.filter(
            (id: number) => id !== idConcepto
        );
        form.setValue("conceptos", conceptosActualizados);
        // Limpiar configuración de UMA para este concepto
        const newUmaValues = { ...umaValues };
        delete newUmaValues[idConcepto];
        setUmaValues(newUmaValues);
    };

    // Alternar expansión de un concepto
    // [Función removida - ya no se necesita con layout inline]

    // Actualizar valor de UMA aplicada (para UMA editable)
    const handleUpdateUmaAplicada = (idConcepto: number, valor: number, concepto: IGetConceptoAdeudoResponse) => {
        const minValue = Number(concepto.umaMinimo) || 0;
        const maxValue = Number(concepto.umaMaximo) || 0;

        // Log detallado
        console.log(`📊 handleUpdateUmaAplicada - Concepto: ${concepto.codigo}`);
        console.log(`   Valor ingresado: ${valor}`);
        console.log(`   Rango permitido: ${minValue} - ${maxValue}`);

        // Validar que esté dentro del rango
        if (isValidUmaValue(valor, minValue, maxValue)) {
            console.log(`✅ Valor ${valor} está dentro del rango. Actualizando...`);
            setUmaValues((prev) => ({
                ...prev,
                [idConcepto]: {
                    ...prev[idConcepto],
                    umaAplicada: parseFloat(valor.toFixed(1)),
                },
            }));
        } else {
            console.log(`❌ Valor ${valor} está fuera del rango [${minValue}, ${maxValue}]. No se actualiza.`);
        }
    };

    // Actualizar si se usa UMA mínima o máxima (para UMA no editable)
    const handleToggleUsaMinima = (idConcepto: number, usaMinima: boolean) => {
        setUmaValues((prev) => ({
            ...prev,
            [idConcepto]: {
                ...prev[idConcepto],
                usaMinima: usaMinima,
            },
        }));
    };

    return (
        <motion.div 
            className="space-y-6"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
        >
            <div className="flex flex-col sm:flex-row gap-5 justify-between">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.05 }}
                >
                    <h3 className="text-lg font-semibold">Conceptos de la Infracción</h3>
                    <p className="text-sm text-muted-foreground">
                        Agregue uno o más conceptos de infracción
                    </p>
                </motion.div>
                {/* Botón para agregar conceptos */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                >
                <FormField
                    control={form.control}
                    name="conceptos"
                    render={() => (
                        <FormItem>
                            <FormControl>
                                <Button
                                    type="button"
                                    onClick={() => setModalConceptoOpen(true)}
                                    className="w-full justify-center h-auto py-3 transition-all duration-200 hover:border-primary/50 hover:shadow-sm hover:bg-accent/50"
                                >
                                    <Plus className="mr-2 h-4 w-4" />
                                    Agregar Concepto de Infracción
                                </Button>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                </motion.div>
            </div>

            <motion.div 
                className="grid gap-4 lg:grid-cols-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.15 }}
            >
                {/* Prueba de aire aspirado */}
                <div className="space-y-4">
                    <FormField
                        control={form.control}
                        name="pruebaAireAspirado"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between">
                                <div className="flex items-center justify-between">
                                    <FormControl>
                                        <Switch checked={!!field.value} onCheckedChange={field.onChange} />
                                    </FormControl>
                                    <div className="ml-2 space-y-0.5 ">
                                        <FormLabel>¿Se aplicó prueba de aire aspirado?</FormLabel>
                                        <FormDescription>
                                            Active si se realizó la prueba de aire aspirado al infractor.
                                        </FormDescription>
                                    </div>

                                </div>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {/* Mostrar campo de resultado si se aplicó la prueba */}
                    {tienePruebaAireAspirado && (
                        <FormField
                            control={form.control}
                            name="resultadoPruebaAireAspirado"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Resultado de la Prueba de Aire Aspirado *</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ingrese el resultado" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}
                </div>

                {/* Mal Comportamiento */}
                <div className="space-y-4">
                    <FormField
                        control={form.control}
                        name="tieneMalComportamiento"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between">
                                <div className="flex items-center justify-between">
                                    <FormControl>
                                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                                    </FormControl>
                                    <div className="space-y-0.5 ml-2">
                                        <FormLabel>¿El infractor tuvo mal comportamiento?</FormLabel>
                                        <FormDescription>
                                            Active esta opción si hubo resistencia, agresión o mal comportamiento
                                        </FormDescription>
                                    </div>
                                </div>

                            </FormItem>
                        )}
                    />
                    {tieneMalComportamiento && (
                        <FormField
                            control={form.control}
                            name="motivoMalComportamiento"
                            render={({ field }) => {
                                const valor = (field.value ?? "").toString();
                                const longitud = valor.trim().length;
                                return (
                                    <FormItem>
                                        <FormLabel>Motivo del Mal Comportamiento *</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                {...field}
                                                placeholder="Ingrese el motivo del mal comportamiento del infractor"
                                                rows={3}
                                                className="resize-none"
                                            />
                                        </FormControl>
                                        {/* Minimo 10 caracteres */}
                                        {longitud > 0 && longitud < 10 ? (
                                            <p className="text-xs text-destructive">Mínimo 10 caracteres.</p>
                                        ) : null}
                                        <FormMessage />
                                    </FormItem>
                                );
                            }}
                        />
                    )}
                </div>
                {/* Descripción general */}
                <FormField
                    control={form.control}
                    name="observacionesGenerales"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Descripción General de los Hechos *</FormLabel>
                            <FormControl>
                                <Textarea
                                    {...field}
                                    placeholder="Ingrese una descripción general de los hechos relacionados con la infracción"
                                    rows={4}
                                    className="resize-none"
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </motion.div>

            {/* Tabla de conceptos seleccionados con configuración de UMA */}
            <AnimatePresence mode="wait">
            {conceptosSeleccionados.length > 0 && (
                <motion.div
                    className="space-y-4"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                >
                    <p className="text-sm font-medium">
                        Conceptos agregados ({conceptosSeleccionados.length})
                    </p>

                    <div className="border rounded-lg overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[80px]">Código</TableHead>
                                    <TableHead>Concepto</TableHead>
                                    <TableHead className="text-center w-[120px]">Rango UMA</TableHead>
                                    <TableHead className="text-center w-[130px]">UMA Aplicada</TableHead>
                                    <TableHead className="text-right w-[100px]">Monto</TableHead>
                                    <TableHead className="text-center w-[60px]">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {conceptosSeleccionados.map((concepto) => {
                                    const config = umaValues[concepto.idConcepto];
                                    const usaMinima = config?.usaMinima ?? true;

                                    // Calcular la UMA aplicada según el modo
                                    let umaAplicada = 0;
                                    if (concepto.es_capturable) {
                                        umaAplicada = config?.umaAplicada ?? (Number(concepto.umaMinimo) || 0);
                                    } else {
                                        umaAplicada = usaMinima
                                            ? (Number(concepto.umaMinimo) || 0)
                                            : (Number(concepto.umaMaximo) || 0);
                                    }

                                    // Monto = UMA Aplicada * Valor UMA Vigente
                                    const montoDelConcepto = umaAplicada * valorUmaVigente;

                                    return (
                                        <TableRow key={concepto.idConcepto} className="hover:bg-muted/50">
                                            <TableCell>
                                                <Badge variant="secondary" className="font-mono text-xs">
                                                    {concepto.codigo}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="font-medium text-sm">
                                                {concepto.nombre}
                                            </TableCell>

                                            {/* Rango de UMA o selección */}
                                            <TableCell className="text-center text-xs">
                                                {concepto.es_capturable ? (
                                                    <span className="text-muted-foreground">
                                                        {Number(concepto.umaMinimo || 0).toFixed(1)} - {Number(concepto.umaMaximo || 0).toFixed(1)}
                                                    </span>
                                                ) : (
                                                    <div className="flex items-center justify-center gap-1">
                                                        <label className="cursor-pointer flex items-center gap-1">
                                                            <input
                                                                type="radio"
                                                                name={`uma-${concepto.idConcepto}`}
                                                                checked={usaMinima}
                                                                onChange={() => handleToggleUsaMinima(concepto.idConcepto, true)}
                                                                className="cursor-pointer"
                                                            />
                                                            <span className="text-xs">Min</span>
                                                        </label>
                                                        <label className="cursor-pointer flex items-center gap-1">
                                                            <input
                                                                type="radio"
                                                                name={`uma-${concepto.idConcepto}`}
                                                                checked={!usaMinima}
                                                                onChange={() => handleToggleUsaMinima(concepto.idConcepto, false)}
                                                                className="cursor-pointer"
                                                            />
                                                            <span className="text-xs">Max</span>
                                                        </label>
                                                    </div>
                                                )}
                                            </TableCell>

                                            {/* Campo de UMA aplicada */}
                                            <TableCell className="text-center">
                                                {concepto.es_capturable ? (
                                                    <div className="flex flex-col items-center gap-1">
                                                        <Input
                                                            type="number"
                                                            min={Number(concepto.umaMinimo || 0)}
                                                            max={Number(concepto.umaMaximo || 0)}
                                                            step="0.1"
                                                            value={config?.umaAplicada ?? (Number(concepto.umaMinimo) || 0)}
                                                            onChange={(e) => handleUpdateUmaAplicada(concepto.idConcepto, parseFloat(e.target.value) || 0, concepto)}
                                                            placeholder="Ingrese la UMA"
                                                            className="h-8 text-sm text-center w-28"
                                                        />
                                                        <span className="text-xs text-muted-foreground">
                                                            {Number(concepto.umaMinimo || 0).toFixed(1)} - {Number(concepto.umaMaximo || 0).toFixed(1)}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="font-mono text-sm">
                                                        {Number(usaMinima ? (concepto.umaMinimo || 0) : (concepto.umaMaximo || 0)).toFixed(1)}
                                                    </span>
                                                )}
                                            </TableCell>

                                            {/* Monto calculado */}
                                            <TableCell className="text-right font-mono font-semibold text-sm">
                                                ${montoDelConcepto.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </TableCell>

                                            {/* Botón eliminar */}
                                            <TableCell className="text-center">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleRemoveTipoInfraccion(concepto.idConcepto)}
                                                    className="hover:bg-destructive/20 hover:text-destructive"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                                {/* Fila de totales */}
                                <TableRow className="bg-muted/50 font-semibold">
                                    <TableCell colSpan={3} className="text-right">
                                        Total:
                                    </TableCell>
                                    <TableCell className="text-center font-mono">
                                        {conceptosSeleccionados.reduce((sum, c) => {
                                            const config = umaValues[c.idConcepto];
                                            const usaMinima = config?.usaMinima ?? true;

                                            let umaAplicada = 0;
                                            if (c.es_capturable) {
                                                umaAplicada = config?.umaAplicada ?? (Number(c.umaMinimo) || 0);
                                            } else {
                                                umaAplicada = usaMinima
                                                    ? (Number(c.umaMinimo) || 0)
                                                    : (Number(c.umaMaximo) || 0);
                                            }

                                            return sum + umaAplicada;
                                        }, 0).toFixed(1)}
                                    </TableCell>
                                    <TableCell className="text-right font-mono text-lg">
                                        ${totalMontoCalculado.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </TableCell>
                                    <TableCell />
                                </TableRow>
                            </TableBody>
                        </Table>
                    </div>
                </motion.div>
            )}
            </AnimatePresence>




            {/* Modal de búsqueda de conceptos de adeudo */}
            <BuscadorConceptoModal
                open={modalConceptoOpen}
                onOpenChange={setModalConceptoOpen}
                onSelectConcepto={handleSelectTipoInfraccion}
                conceptosAdeudo={conceptosDisponibles}
            />
        </motion.div>
    );
}
