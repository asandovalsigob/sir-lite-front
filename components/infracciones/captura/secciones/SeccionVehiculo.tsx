"use client";

import { useState, useEffect } from "react";
import { UseFormReturn } from "react-hook-form";
import { motion, AnimatePresence } from "motion/react";
import { Search, CheckCircle2, Car, Undo2, UserPlus, Loader2, Plus, FileText, CheckCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { consultarVehiculoExterno, getVehiculosInfraccionByPlaca, ConsultaVehiculoExternaData } from "@/actions/vehiculosActions";
import { VehiculoInfraccion } from "@/interfaces/vehicular/vehiculosInterface";
import { FormularioVehiculoModal } from "../shared/FormularioVehiculoModal";
// import { getMarcasActivas } from "@/actions/marcasActions";
import { toast } from "sonner";

interface SeccionVehiculoProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    form: UseFormReturn<any>;
    tipoInfractor: "contribuyente" | "noRegistrado";
}

export function SeccionVehiculo({ form }: SeccionVehiculoProps) {
    const vehiculoId = form.watch("idVehiculoInfraccion");
    const selectedVehicle = form.watch("selectedVehicle");
    const [vehiculoSeleccionado, setVehiculoSeleccionado] = useState<VehiculoInfraccion | null>(null);
    const [activeSearchTab, setActiveSearchTab] = useState<"interno" | "externo">("interno");

    // Estado para búsqueda
    const [vehicleSearchQuery, setVehicleSearchQuery] = useState("");
    const [isVehicleSearching, setIsVehicleSearching] = useState(false);
    const [vehicleSearchResults, setVehicleSearchResults] = useState<VehiculoInfraccion[]>([]);
    const [hasVehicleSearched, setHasVehicleSearched] = useState(false);

    // Estado del modal de formulario
    const [formularioModalOpen, setFormularioModalOpen] = useState(false);
    const [vehiculoEdit, setVehiculoEdit] = useState<VehiculoInfraccion | null>(null);
    const [marcaSearchText, setMarcaSearchText] = useState<string>("");

    // Tipo de vehículo: 'patron' (del patrón) o 'noRegistrado'
    const tipoVehiculo = form.watch("tipoVehiculo") || "noRegistrado";

    // Inicializar vehículo seleccionado desde el formulario (modo edición)
    useEffect(() => {
        if (selectedVehicle && !vehiculoSeleccionado) {
            console.log("📋 Inicializando vehículo desde formulario:", selectedVehicle);
            setVehiculoSeleccionado(selectedVehicle);
        }
    }, [selectedVehicle, vehiculoSeleccionado]);

    // Modo de búsqueda para vehículos registrados: 'placa' o 'vin'
    const [vehiculoSearchMode, setVehiculoSearchMode] = useState<"placa" | "vin">("placa");

    const [externalPlaca, setExternalPlaca] = useState("");
    const [externalNumeroSerie, setExternalNumeroSerie] = useState("");
    const [externalResult, setExternalResult] = useState<ConsultaVehiculoExternaData | null>(null);
    const [externalError, setExternalError] = useState<string | null>(null);
    const [isExternalSearching, setIsExternalSearching] = useState(false);

    const tieneVehiculoRegistrado = !!vehiculoId && vehiculoSeleccionado;

    const buscarVehiculos = async (query: string) => {
        try {
            const results = await getVehiculosInfraccionByPlaca(query);
            return results;
        } catch (error) {
            console.error("Error buscando vehículos:", error);
            return [];
        }
    };

    const handleVehicleSearch = async () => {
        if (!vehicleSearchQuery || vehicleSearchQuery.length < 2) return;
        setIsVehicleSearching(true);
        setHasVehicleSearched(true);
        try {
            const results = await buscarVehiculos(vehicleSearchQuery);
            console.log("🔍 Resultados búsqueda vehículos:", results);
            setVehicleSearchResults(results);
        } finally {
            setIsVehicleSearching(false);
        }
    };

    const handleExternalSearch = async () => {
        if (!externalPlaca.trim()) return;
        setIsExternalSearching(true);
        setExternalError(null);
        setExternalResult(null);

        try {
            const response = await consultarVehiculoExterno({
                placa: externalPlaca.trim(),
                numeroSerie: externalNumeroSerie.trim() || undefined,
            });

            if (response.error) {
                setExternalError(response.message);
                toast.error(response.message);
                return;
            }

            if (response.data) {
                setExternalResult(response.data);
                toast.success("Vehículo encontrado en el padrón externo");
            } else {
                setExternalError("No se encontraron datos del vehículo");
                toast.error("No se encontraron datos del vehículo");
            }
        } catch (error) {
            console.error("❌ Error consulta externa:", error);
            setExternalError("No se pudo consultar el servicio externo");
            toast.error("No se pudo consultar el servicio externo");
        } finally {
            setIsExternalSearching(false);
        }
    };

    const handleCreateFromExternalData = async () => {
        if (!externalResult?.consultaVehiculoReturn) return;

        const externalData = externalResult.consultaVehiculoReturn;
        
        // Buscar marca en el catálogo
        // let idMarcaNormalizada: number | undefined = undefined;
        // let marcaCapturada: string | undefined = undefined;
        const marcaTexto = externalData.marca.replace(/"/g, "").trim().toUpperCase().split(" ")[0];
        
        // try {
        //     const marcasResult = await getMarcasActivas();
        //     if (!marcasResult.error && marcasResult.data) {
        //         // Buscar la marca que coincida con el texto del servicio externo
        //         const marcaEncontrada = marcasResult.data.find(
        //             m => m.nombre.toUpperCase() === marcaTexto
        //         );
                
        //         if (marcaEncontrada) {
        //             idMarcaNormalizada = marcaEncontrada.idMarca;
        //             marcaCapturada = marcaEncontrada.nombre.toUpperCase();
        //             console.log("✅ Marca encontrada en catálogo:", marcaEncontrada);
        //             toast.success(`Marca encontrada: ${marcaEncontrada.nombre}`);
        //         } else {
        //             console.log("⚠️ Marca no encontrada en catálogo:", marcaTexto);
        //             toast.warning("Marca no encontrada en el catálogo. Deberá seleccionarla manualmente.");
        //         }
        //     }
        // } catch (error) {
        //     console.error("❌ Error buscando marca:", error);
        // }
        
        // Crear objeto con datos pre-llenados del servicio externo
        const prefilledData: Partial<VehiculoInfraccion> = {
            placaCapturada: externalData.placa,
            vin: externalData.serie,
            submarcaCapturada: externalData.linea,
            modeloCapturado: externalData.version,
            anioCapturado: parseInt(externalData.modelo),
            tipoVehiculoCapturado: externalData.clasificacion,
            observaciones: `Motor: ${externalData.motor} | Estatus padrón: ${externalData.estatus}`,
            tipoIdentificacion: "placas" as const,
            idEstadoExpedicion: 20, // Oaxaca por defecto para vehículos del servicio externo
        };

        // Solo incluir marca si se encontró en el catálogo
        // if (idMarcaNormalizada && marcaCapturada) {
        //     prefilledData.idMarcaNormalizada = idMarcaNormalizada;
        //     prefilledData.marcaCapturada = marcaCapturada;
        // }

        // Guardar datos pre-llenados en el estado para pasarlos al modal
        setVehiculoEdit(prefilledData as VehiculoInfraccion);
        
        // Guardar texto de marca para búsqueda en el modal de marcas
        setMarcaSearchText(marcaTexto);
        
        // Abrir modal de formulario
        setFormularioModalOpen(true);
        
        toast.info("Complete los campos faltantes del formulario");
    };

    const handleSelectVehicle = (v: VehiculoInfraccion) => {
        // Guardar vehículo seleccionado
        setVehiculoSeleccionado(v);
        // Persistir selección en el formulario para rehidratación al cambiar de tabs
        form.setValue("selectedVehicle", v);

        // Llenar formulario principal con TODA la información del vehículo
        form.setValue("vehiculoId", Number(v.idVehiculoInfraccion));
        form.setValue("idVehiculoInfraccion", Number(v.idVehiculoInfraccion));
        form.setValue("vehiculoPlacas", v.placaCapturada || v.numeroPermiso || v.numeroEconomico || "");
        form.setValue("placaCapturada", v.placaCapturada || "");
        form.setValue("numeroPermiso", v.numeroPermiso || "");
        form.setValue("numeroEconomico", v.numeroEconomico || "");
        form.setValue("vehiculoMarca", v.marcaCapturada || "");
        form.setValue("marcaCapturada", v.marcaCapturada || "");
        form.setValue("vehiculoModelo", v.modeloCapturado || "");
        form.setValue("modeloCapturado", v.modeloCapturado || "");
        form.setValue("vehiculoAnio", v.anioCapturado || undefined);
        form.setValue("anioCapturado", v.anioCapturado || undefined);
        form.setValue("vehiculoColor", v.colorCapturado || "");
        form.setValue("colorCapturado", v.colorCapturado || "");
        form.setValue("tipoVehiculoCapturado", v.tipoVehiculoCapturado || "");
        form.setValue("vin", v.vin || "");
        form.setValue("tipoIdentificacion", v.tipoIdentificacion || "placas");
        form.setValue("tipoServicio", v.tipoServicio || "");
        form.setValue("propietarioVehiculo", v.propietarioVehiculo || "");

        // Limpiar búsqueda
        setVehicleSearchQuery("");
        setVehicleSearchResults([]);
        setHasVehicleSearched(false);
    };

    const buscarOtroVehiculo = () => {
        // Limpiar vehículo seleccionado y permitir nueva búsqueda
        setVehiculoSeleccionado(null);
        form.setValue("selectedVehicle", null);
        form.setValue("vehiculoId", "");
        form.setValue("idVehiculoInfraccion", "");
        setVehicleSearchQuery("");
        setVehicleSearchResults([]);
        setHasVehicleSearched(false);
    };

    const handleAbrirFormularioCrear = () => {
        setVehiculoEdit(null);
        setFormularioModalOpen(true);
    };

    const handleAbrirFormularioEditar = () => {
        setVehiculoEdit(vehiculoSeleccionado);
        setFormularioModalOpen(true);
    };

    const handleSuccessFormulario = (vehiculo: VehiculoInfraccion) => {
        // Seleccionar el vehículo creado/editado
        setVehiculoSeleccionado(vehiculo);
        // Persistir en el formulario para evitar pérdida de estado al cambiar de tab
        form.setValue("selectedVehicle", vehiculo);

        // Llenar formulario principal con TODA la información del vehículo
        form.setValue("vehiculoId", Number(vehiculo.idVehiculoInfraccion));
        form.setValue("idVehiculoInfraccion", Number(vehiculo.idVehiculoInfraccion));
        form.setValue("vehiculoPlacas", vehiculo.placaCapturada || vehiculo.numeroPermiso || vehiculo.numeroEconomico || "");
        form.setValue("placaCapturada", vehiculo.placaCapturada || "");
        form.setValue("numeroPermiso", vehiculo.numeroPermiso || "");
        form.setValue("numeroEconomico", vehiculo.numeroEconomico || "");
        form.setValue("vehiculoMarca", vehiculo.marcaCapturada || "");
        form.setValue("marcaCapturada", vehiculo.marcaCapturada || "");
        form.setValue("vehiculoModelo", vehiculo.modeloCapturado || "");
        form.setValue("modeloCapturado", vehiculo.modeloCapturado || "");
        form.setValue("vehiculoAnio", vehiculo.anioCapturado || undefined);
        form.setValue("anioCapturado", vehiculo.anioCapturado || undefined);
        form.setValue("vehiculoColor", vehiculo.colorCapturado || "");
        form.setValue("colorCapturado", vehiculo.colorCapturado || "");
        form.setValue("tipoVehiculoCapturado", vehiculo.tipoVehiculoCapturado || "");
        form.setValue("vin", vehiculo.vin || "");
        form.setValue("tipoIdentificacion", vehiculo.tipoIdentificacion || "placas");
        form.setValue("tipoServicio", vehiculo.tipoServicio || "");
        form.setValue("propietarioVehiculo", vehiculo.propietarioVehiculo || "");

        // Limpiar búsqueda para que se muestre solo el vehículo seleccionado
        setVehicleSearchQuery("");
        setVehicleSearchResults([]);
        setHasVehicleSearched(false);

        // Limpiar búsqueda externa si viene de ahí
        setExternalResult(null);
        setExternalPlaca("");
        setExternalNumeroSerie("");
        setExternalError(null);

        // Cambiar a pestaña interna para mostrar vehículo seleccionado
        setActiveSearchTab("interno");

        setFormularioModalOpen(false);
    };

    return (
        <motion.div
            className="space-y-6"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
        >
            <div className="flex flex-col md:flex-row gap-5">
                <div className="w-full lg:w-2/5">
                    <h3 className="text-lg font-semibold">Datos del Vehículo</h3>
                    <p className="text-sm text-muted-foreground">
                        {tieneVehiculoRegistrado
                            ? "Vehículo seleccionado para la infracción"
                            : "Busque o capture los datos del vehículo involucrado"}
                    </p>
                </div>

                {/* Selector tipo de vehículo (patrón / no registrado) */}
                <motion.div
                    className="w-full"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.05 }}
                >
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant={tipoVehiculo === "patron" ? "default" : "outline"}
                            onClick={() => form.setValue("tipoVehiculo", "patron")}
                            className="flex items-center gap-3 p-4 py-6 transition-all duration-200 hover:shadow-sm lg:w-1/2"
                        >
                            <Car className="h-4 w-4" />
                            <div>
                                <div className="font-medium">Registrado</div>
                                <div className="text-xs opacity-80">Padrón Oficial</div>
                            </div>
                        </Button>
                        <Button
                            type="button"
                            variant={tipoVehiculo === "noRegistrado" ? "default" : "outline"}
                            onClick={() => form.setValue("tipoVehiculo", "noRegistrado")}
                            className="flex items-center gap-3 p-4 py-6 transition-all duration-200 hover:shadow-sm lg:w-1/2"
                        >
                            <UserPlus className="h-4 w-4" />
                            <div>
                                <div className="font-medium">No Registrado</div>
                                <div className="text-xs opacity-80">Capturar vehículo manualmente</div>
                            </div>
                        </Button>
                    </div>
                </motion.div>
            </div>

            {/* Buscador de vehículos */}
            <AnimatePresence mode="wait">
                {!tieneVehiculoRegistrado && (
                    <motion.div
                        className="space-y-4 p-4 border rounded-lg"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3, delay: 0.1 }}
                    >
                        <div className="flex flex-col gap-3">
                            <div>
                                <h4 className="font-medium">Buscar vehículo</h4>
                                <p className="text-sm text-muted-foreground">
                                    Usa el padrón actual o la nueva consulta externa.
                                </p>
                            </div>

                            <Tabs value={activeSearchTab} onValueChange={(value) => setActiveSearchTab(value as "interno" | "externo")}>
                                <TabsList className="grid w-full md:w-auto grid-cols-2">
                                    <TabsTrigger value="interno">Interna</TabsTrigger>
                                    <TabsTrigger value="externo">Padrón de Oaxaca</TabsTrigger>
                                </TabsList>

                                <TabsContent value="interno" className="space-y-3 mt-3">
                                    {/* Modo de búsqueda para vehículos registrados: placa o VIN */}
                                    {tipoVehiculo === "patron" && (
                                        <div className="flex items-center gap-2 mb-1">
                                            <div className="text-xs text-muted-foreground">Buscar por:</div>
                                            <div className="flex gap-2">
                                                <Button
                                                    size="sm"
                                                    variant={vehiculoSearchMode === "placa" ? "default" : "outline"}
                                                    onClick={() => setVehiculoSearchMode("placa")}
                                                >
                                                    Placa
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant={vehiculoSearchMode === "vin" ? "default" : "outline"}
                                                    onClick={() => setVehiculoSearchMode("vin")}
                                                >
                                                    VIN
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex gap-2">
                                        <Input
                                            placeholder={
                                                tipoVehiculo === "patron"
                                                    ? `Ingrese ${vehiculoSearchMode === "placa" ? "la placa" : "el VIN del vehículo"}`
                                                    : "Ingrese la placa o VIN"
                                            }
                                            value={vehicleSearchQuery}
                                            onChange={(e) => {
                                                const newValue = e.target.value;
                                                setVehicleSearchQuery(newValue);
                                                if (newValue.trim() === "") {
                                                    setVehicleSearchResults([]);
                                                    setHasVehicleSearched(false);
                                                }
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter" && vehicleSearchQuery.length >= 2 && !isVehicleSearching) {
                                                    e.preventDefault();
                                                    handleVehicleSearch();
                                                }
                                            }}
                                        />
                                        <Button
                                            type="button"
                                            onClick={handleVehicleSearch}
                                            disabled={isVehicleSearching || vehicleSearchQuery.length < 2}
                                        >
                                            {isVehicleSearching ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                    Buscando...
                                                </>
                                            ) : (
                                                <>
                                                    <Search className="h-4 w-4 mr-2" />
                                                    Buscar
                                                </>
                                            )}
                                        </Button>
                                    </div>

                                    <AnimatePresence mode="wait">
                                        {vehicleSearchResults.length > 0 && (
                                            <motion.div
                                                className="space-y-2 max-h-96 overflow-y-auto"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                transition={{ duration: 0.2 }}
                                            >
                                                <p className="text-sm font-medium">
                                                    {vehicleSearchResults.length} resultado{vehicleSearchResults.length !== 1 ? "s" : ""}
                                                </p>
                                                {vehicleSearchResults.map((v) => (
                                                    <Card
                                                        key={v.idVehiculoInfraccion}
                                                        className="p-3 cursor-pointer hover:bg-primary/5 hover:border-primary/50 transition-all"
                                                        onClick={() => handleSelectVehicle(v)}
                                                    >
                                                        <div className="flex items-start justify-between gap-2">
                                                            <div className="flex-1 min-w-0 space-y-2">
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <Badge className="font-mono font-semibold text-xs">
                                                                        {v.placaCapturada || v.numeroPermiso || v.numeroEconomico || "N/A"}
                                                                    </Badge>
                                                                    <span className="text-xs font-medium text-muted-foreground">
                                                                        ({v.tipoIdentificacion})
                                                                    </span>
                                                                    <span className="text-sm font-semibold">
                                                                        {v.tipoVehiculoCapturado || "Sin tipo"}
                                                                    </span>
                                                                </div>

                                                                {(v.marcaCapturada || v.modeloCapturado || v.anioCapturado || v.colorCapturado) && (
                                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs bg-slate-50 dark:bg-slate-900/30 p-2 rounded">
                                                                        {v.marcaCapturada && (
                                                                            <div>
                                                                                <p className="text-muted-foreground font-medium">Marca</p>
                                                                                <p className="font-medium truncate">
                                                                                    {v.marcaCapturada} {v.submarcaCapturada || ""}
                                                                                </p>
                                                                            </div>
                                                                        )}
                                                                        {v.modeloCapturado && (
                                                                            <div>
                                                                                <p className="text-muted-foreground font-medium">Modelo</p>
                                                                                <p className="font-medium">{v.modeloCapturado}</p>
                                                                            </div>
                                                                        )}
                                                                        {v.anioCapturado && (
                                                                            <div>
                                                                                <p className="text-muted-foreground font-medium">Año</p>
                                                                                <p className="font-medium">{v.anioCapturado}</p>
                                                                            </div>
                                                                        )}
                                                                        {v.colorCapturado && (
                                                                            <div>
                                                                                <p className="text-muted-foreground font-medium">Color</p>
                                                                                <p className="font-medium truncate">{v.colorCapturado}</p>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>

                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleSelectVehicle(v);
                                                                }}
                                                                className="flex-shrink-0"
                                                            >
                                                                Seleccionar
                                                            </Button>
                                                        </div>
                                                    </Card>
                                                ))}
                                            </motion.div>
                                        )}

                                        {hasVehicleSearched && !isVehicleSearching && vehicleSearchResults.length === 0 && (
                                            <motion.div
                                                className="text-sm text-muted-foreground text-center py-4 border rounded-lg bg-muted/50 space-y-2"
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0 }}
                                                transition={{ duration: 0.2 }}
                                            >
                                                <div>No se encontraron vehículos con ese criterio</div>
                                                {tipoVehiculo === "noRegistrado" && (
                                                    <div className="flex justify-center">
                                                        <Button type="button" onClick={handleAbrirFormularioCrear}>
                                                            <Plus className="h-4 w-4 mr-2" />
                                                            Agregar nuevo vehículo
                                                        </Button>
                                                    </div>
                                                )}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {tipoVehiculo === "noRegistrado" && !hasVehicleSearched && (
                                        <div className="flex justify-center pt-2">
                                            <Button type="button" variant="outline" onClick={handleAbrirFormularioCrear}>
                                                <Plus className="h-4 w-4 mr-2" />
                                                Crear Nuevo Vehículo
                                            </Button>
                                        </div>
                                    )}
                                </TabsContent>

                                <TabsContent value="externo" className="space-y-3 mt-3">
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Consulta contra el servicio externo. La integración final depende de la respuesta del API.
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                        <Input
                                            placeholder="Placa (obligatorio)"
                                            value={externalPlaca}
                                            onChange={(e) => setExternalPlaca(e.target.value.toUpperCase())}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter" && !isExternalSearching && externalPlaca.trim()) {
                                                    e.preventDefault();
                                                    handleExternalSearch();
                                                }
                                            }}
                                        />
                                        <Input
                                            placeholder="Número de serie (opcional)"
                                            value={externalNumeroSerie}
                                            onChange={(e) => setExternalNumeroSerie(e.target.value.toUpperCase())}
                                        />
                                    </div>

                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            onClick={handleExternalSearch}
                                            disabled={isExternalSearching || !externalPlaca.trim()}
                                        >
                                            {isExternalSearching ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                    Consultando...
                                                </>
                                            ) : (
                                                <>
                                                    <Search className="h-4 w-4 mr-2" />
                                                    Consultar servicio externo
                                                </>
                                            )}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => {
                                                setExternalPlaca("");
                                                setExternalNumeroSerie("");
                                                setExternalResult(null);
                                                setExternalError(null);
                                            }}
                                        >
                                            Limpiar
                                        </Button>
                                    </div>

                                    {externalError && (
                                        <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
                                            <div className="flex items-start gap-2">
                                                <div className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5">
                                                    ❌
                                                </div>
                                                <div className="text-sm text-red-700 dark:text-red-300">
                                                    {externalError}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {externalResult?.consultaVehiculoReturn && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="space-y-3"
                                        >
                                            <Card className="p-4 bg-blue-50 dark:bg-blue-950/20 border-2 border-blue-200 dark:border-blue-800">
                                                <div className="space-y-3">
                                                    {/* Encabezado */}
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="flex items-center gap-2">
                                                            <CheckCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                                                            <div>
                                                                <h4 className="font-semibold text-blue-900 dark:text-blue-100">
                                                                    Vehículo encontrado
                                                                </h4>
                                                                <p className="text-xs text-blue-600 dark:text-blue-400">
                                                                    {externalResult.consultaVehiculoReturn.descripcion}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="px-2 py-1 bg-blue-100 dark:bg-blue-900/50 rounded text-xs font-medium text-blue-700 dark:text-blue-300">
                                                            {externalResult.consultaVehiculoReturn.estatus}
                                                        </div>
                                                    </div>

                                                    {/* Datos principales */}
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-white dark:bg-slate-900/50 p-3 rounded border border-blue-100 dark:border-blue-900">
                                                        <div>
                                                            <div className="text-xs text-muted-foreground mb-0.5">Placa</div>
                                                            <div className="font-mono font-semibold text-sm">
                                                                {externalResult.consultaVehiculoReturn.placa}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="text-xs text-muted-foreground mb-0.5">Serie (VIN)</div>
                                                            <div className="font-mono text-sm">
                                                                {externalResult.consultaVehiculoReturn.serie}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="text-xs text-muted-foreground mb-0.5">Marca</div>
                                                            <div className="text-sm">
                                                                {externalResult.consultaVehiculoReturn.marca.replace(/"/g, "")}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="text-xs text-muted-foreground mb-0.5">Línea</div>
                                                            <div className="text-sm">
                                                                {externalResult.consultaVehiculoReturn.linea}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="text-xs text-muted-foreground mb-0.5">Versión</div>
                                                            <div className="text-sm">
                                                                {externalResult.consultaVehiculoReturn.version}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="text-xs text-muted-foreground mb-0.5">Modelo (Año)</div>
                                                            <div className="text-sm">
                                                                {externalResult.consultaVehiculoReturn.modelo}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="text-xs text-muted-foreground mb-0.5">Motor</div>
                                                            <div className="font-mono text-sm">
                                                                {externalResult.consultaVehiculoReturn.motor}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="text-xs text-muted-foreground mb-0.5">Clasificación</div>
                                                            <div className="text-sm">
                                                                {externalResult.consultaVehiculoReturn.clasificacion}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Botón para abrir formulario con datos pre-llenados */}
                                                    <div className="flex gap-2 pt-2">
                                                        <Button
                                                            type="button"
                                                            onClick={handleCreateFromExternalData}
                                                            className="flex-1 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600"
                                                        >
                                                            <FileText className="h-4 w-4 mr-2" />
                                                            Crear vehículo con estos datos
                                                        </Button>
                                                    </div>
                                                </div>
                                            </Card>
                                        </motion.div>
                                    )}

                                    {!externalResult && !externalError && !isExternalSearching && (
                                        <div className="text-xs text-muted-foreground p-3 bg-muted/50 rounded-lg">
                                            🔍 Ingresa la placa para consultar el padrón vehicular de Oaxaca.
                                        </div>
                                    )}
                                </TabsContent>
                            </Tabs>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mostrar vehículo seleccionado */}
            <AnimatePresence mode="wait">
                {tieneVehiculoRegistrado && vehiculoSeleccionado && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >                <Card className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border-2 border-emerald-200 dark:border-emerald-800">
                            <div className="space-y-3">
                                {/* Encabezado */}
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2 flex-1 min-w-0">
                                        <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <Badge className="font-mono font-bold text-sm px-2 py-0.5 flex-shrink-0">
                                                    {vehiculoSeleccionado.placaCapturada ||
                                                        vehiculoSeleccionado.numeroPermiso ||
                                                        vehiculoSeleccionado.numeroEconomico ||
                                                        "N/A"}
                                                </Badge>
                                                <span className="text-sm font-semibold">
                                                    {vehiculoSeleccionado.tipoVehiculoCapturado || "Tipo no especificado"}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                Tipo: {vehiculoSeleccionado.tipoIdentificacion}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        {tipoVehiculo === "noRegistrado" && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={handleAbrirFormularioEditar}
                                                className="flex-shrink-0"
                                            >
                                                Editar
                                            </Button>
                                        )}
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={buscarOtroVehiculo}
                                            className="flex-shrink-0 border-emerald-300 hover:bg-emerald-100 dark:border-emerald-700 dark:hover:bg-emerald-900/50"
                                            title="Cambiar vehículo"
                                        >
                                            <Undo2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>

                                {/* Información del vehículo */}
                                {(vehiculoSeleccionado.marcaCapturada ||
                                    vehiculoSeleccionado.modeloCapturado ||
                                    vehiculoSeleccionado.anioCapturado ||
                                    vehiculoSeleccionado.colorCapturado) && (
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 bg-white dark:bg-slate-900/50 p-2 rounded text-xs border border-emerald-100 dark:border-emerald-900">
                                            {vehiculoSeleccionado.marcaCapturada && (
                                                <div>
                                                    <p className="text-muted-foreground font-medium">Marca</p>
                                                    <p className="font-semibold truncate">
                                                        {vehiculoSeleccionado.marcaCapturada}
                                                        {vehiculoSeleccionado.submarcaCapturada && ` ${vehiculoSeleccionado.submarcaCapturada}`}
                                                    </p>
                                                </div>
                                            )}
                                            {vehiculoSeleccionado.modeloCapturado && (
                                                <div>
                                                    <p className="text-muted-foreground font-medium">Modelo</p>
                                                    <p className="font-semibold truncate">{vehiculoSeleccionado.modeloCapturado}</p>
                                                </div>
                                            )}
                                            {vehiculoSeleccionado.anioCapturado && (
                                                <div>
                                                    <p className="text-muted-foreground font-medium">Año</p>
                                                    <p className="font-semibold">{vehiculoSeleccionado.anioCapturado}</p>
                                                </div>
                                            )}
                                            {vehiculoSeleccionado.colorCapturado && (
                                                <div>
                                                    <p className="text-muted-foreground font-medium">Color</p>
                                                    <p className="font-semibold truncate">{vehiculoSeleccionado.colorCapturado}</p>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                {/* Información adicional */}
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-white dark:bg-slate-900/50 p-2 rounded text-xs border border-emerald-100 dark:border-emerald-900">
                                    {vehiculoSeleccionado.vin && (
                                        <div>
                                            <p className="text-muted-foreground font-medium">VIN</p>
                                            <p className="font-mono text-xs truncate">{vehiculoSeleccionado.vin}</p>
                                        </div>
                                    )}
                                    {vehiculoSeleccionado.tipoServicio && (
                                        <div>
                                            <p className="text-muted-foreground font-medium">Servicio</p>
                                            <p className="font-semibold capitalize">{vehiculoSeleccionado.tipoServicio}</p>
                                        </div>
                                    )}
                                    {vehiculoSeleccionado.usoVehiculoCapturado && (
                                        <div>
                                            <p className="text-muted-foreground font-medium">Uso</p>
                                            <p className="font-semibold">{vehiculoSeleccionado.usoVehiculoCapturado}</p>
                                        </div>
                                    )}
                                    {vehiculoSeleccionado.estado_expedicion && (
                                        <div>
                                            <p className="text-muted-foreground font-medium">Estado</p>
                                            <p className="font-semibold text-xs">
                                                {vehiculoSeleccionado.estado_expedicion.nombreEstado}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Modal de formulario */}
            <FormularioVehiculoModal
                open={formularioModalOpen}
                onOpenChange={(open) => {
                    setFormularioModalOpen(open);
                    if (!open) setMarcaSearchText("");
                }}
                onSuccess={handleSuccessFormulario}
                vehiculoEdit={vehiculoEdit}
                marcaSearchText={marcaSearchText}
            />
        </motion.div>
    );
}
