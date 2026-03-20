"use client";

import { useState, useEffect, useRef } from "react";
import { UseFormReturn } from "react-hook-form";
import { motion, AnimatePresence } from "motion/react";
import {
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Search, User, UserPlus, Loader2, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { getInfractoresNoRegistradosByNombre, getInfractoresNoRegistradosByIdentificacion, createInfractorNoRegistrado, CreateInfractorNoRegistradoPayload } from "@/actions/InfractoresNoRegistradosActions";
import { InfractorNoRegistrado } from "@/interfaces/vehicular/InfracoresNoRegistrados";
import { getContribuyentesByNombre, getContribuyentesByRazonSocial, getContribuyentesByCURPorRFC, Contribuyente } from "@/actions/contribuyenteActions";
import { getClasificacionLicencias } from "@/actions/clasificacionLicenciaActions";
import { IGetClasificacionLicenciaResponse } from "@/interfaces/clasificacionLicenciaInterfaces";
import { toast } from "sonner";

interface SeccionInfractorProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    form: UseFormReturn<any>;
}

type Persona = {
    id: string;
    nombre: string;
    apellidoPaterno?: string;
    apellidoMaterno?: string;
    razonSocial?: string; // Para personas morales
    curp?: string;
    rfc?: string;
    genero?: string;
    tipoPersona?: "fisica" | "moral";
    telefono?: string;
    correo?: string;
    vehiculo?: {
        id: string;
        placas: string;
        marca: string;
        modelo: string;
        anio: number;
        color: string;
    } | null;
};

// Función para buscar contribuyentes por nombre
const buscarContribuyentesPorNombre = async (query: string): Promise<Persona[]> => {
    if (!query || query.length < 3) return [];

    try {
        const response = await getContribuyentesByNombre(query);
        if (response.success && response.data && response.data.data.length > 0) {
            return response.data.data.map((contrib: Contribuyente) => ({
                id: contrib.idContribuyente,
                nombre: contrib.tipoPersona === "fisica" ? contrib.nombre || "" : "",
                apellidoPaterno: contrib.tipoPersona === "fisica" ? contrib.apellidoPaterno || "" : "",
                apellidoMaterno: contrib.tipoPersona === "fisica" ? contrib.apellidoMaterno || "" : "",
                razonSocial: contrib.tipoPersona === "moral" ? contrib.razonSocial || "" : undefined,
                curp: contrib.curp || "",
                rfc: contrib.rfc,
                genero: contrib.genero || "",
                tipoPersona: contrib.tipoPersona,
                vehiculo: null, // Los vehículos se manejan por separado
            }));
        }
        
        // Si la respuesta fue exitosa pero no hay datos
        if (response.success && (!response.data || !response.data.data || response.data.data.length === 0)) {
            toast.info("No se encontraron contribuyentes con ese nombre");
        }
        
        return [];
    } catch (error) {
        console.error("Error al buscar contribuyentes por nombre:", error);
        toast.error("Error al buscar contribuyentes", {
            description: "Ocurrió un error al realizar la búsqueda. Intente nuevamente."
        });
        return [];
    }
};

// Función para buscar contribuyentes por razón social (personas morales)
const buscarContribuyentesPorRazonSocial = async (query: string): Promise<Persona[]> => {
    if (!query || query.length < 3) return [];

    try {
        const response = await getContribuyentesByRazonSocial(query);
        if (response.success && response.data && response.data.data.length > 0) {
            return response.data.data.map((contrib: Contribuyente) => ({
                id: contrib.idContribuyente,
                nombre: contrib.tipoPersona === "fisica" ? contrib.nombre || "" : "",
                apellidoPaterno: contrib.tipoPersona === "fisica" ? contrib.apellidoPaterno || "" : "",
                apellidoMaterno: contrib.tipoPersona === "fisica" ? contrib.apellidoMaterno || "" : "",
                razonSocial: contrib.tipoPersona === "moral" ? contrib.razonSocial || "" : undefined,
                curp: contrib.curp || "",
                rfc: contrib.rfc,
                genero: contrib.genero || "",
                tipoPersona: contrib.tipoPersona,
                vehiculo: null, // Los vehículos se manejan por separado
            }));
        }
        
        // Si la respuesta fue exitosa pero no hay datos
        if (response.success && (!response.data || !response.data.data || response.data.data.length === 0)) {
            toast.info("No se encontraron empresas con esa razón social");
        }
        
        return [];
    } catch (error) {
        console.error("Error al buscar contribuyentes por razón social:", error);
        toast.error("Error al buscar por razón social", {
            description: "Ocurrió un error al realizar la búsqueda. Intente nuevamente."
        });
        return [];
    }
};

// Función para buscar contribuyentes por CURP o RFC (identificación)
const buscarContribuyentesPorIdentificacion = async (query: string): Promise<Persona[]> => {
    if (!query) return [];

    try {
        const response = await getContribuyentesByCURPorRFC(query);
        if (response.success && response.data && response.data.data.length > 0) {
            return response.data.data.map((contrib: Contribuyente) => ({
                id: contrib.idContribuyente,
                nombre: contrib.tipoPersona === "fisica" ? contrib.nombre || "" : "",
                apellidoPaterno: contrib.tipoPersona === "fisica" ? contrib.apellidoPaterno || "" : "",
                apellidoMaterno: contrib.tipoPersona === "fisica" ? contrib.apellidoMaterno || "" : "",
                razonSocial: contrib.tipoPersona === "moral" ? contrib.razonSocial || "" : undefined,
                curp: contrib.curp || "",
                rfc: contrib.rfc,
                genero: contrib.genero || "",
                tipoPersona: contrib.tipoPersona,
                vehiculo: null, // Los vehículos se manejan por separado
            }));
        }
        
        // Si la respuesta fue exitosa pero no hay datos
        if (response.success && (!response.data || !response.data.data || response.data.data.length === 0)) {
            toast.info("No se encontró ningún contribuyente con esa identificación");
        }
        
        return [];
    } catch (error) {
        console.error("Error al buscar contribuyentes por identificación:", error);
        toast.error("Error al buscar por identificación", {
            description: "Ocurrió un error al realizar la búsqueda. Intente nuevamente."
        });
        return [];
    }
};

const buscarNoRegistrados = async (query: string): Promise<Persona[]> => {
    if (!query || query.length < 3) return [];

    try {
        const response = await getInfractoresNoRegistradosByNombre(query);
        if (response.success && response.data.infractores.length > 0) {
            return response.data.infractores.map((infractor: InfractorNoRegistrado) => ({
                id: infractor.idInfractorNoRegistrado,
                nombre: infractor.nombreCompleto.split(" ")[0],
                apellidoPaterno: infractor.nombreCompleto.split(" ").slice(1, -1).join(" ") || "",
                apellidoMaterno: infractor.nombreCompleto.split(" ").pop() || "",
                telefono: infractor.telefono,
                correo: infractor.correo,
            }));
        }
        
        // Si la respuesta fue exitosa pero no hay datos
        if (response.success && (!response.data.infractores || response.data.infractores.length === 0)) {
            toast.info("No se encontraron infractores con ese nombre");
        }
        
        return [];
    } catch (error) {
        console.error("Error al buscar infractores no registrados:", error);
        toast.error("Error al buscar infractores", {
            description: "Ocurrió un error al realizar la búsqueda. Intente nuevamente."
        });
        return [];
    }
};

const buscarNoRegistradosPorIdentificacion = async (
    tipoIdentificacion: string,
    numeroIdentificacion: string
): Promise<Persona[]> => {
    if (!tipoIdentificacion || !numeroIdentificacion) return [];

    try {
        const response = await getInfractoresNoRegistradosByIdentificacion(tipoIdentificacion, numeroIdentificacion);
        if (response.success && response.data.infractores.length > 0) {
            return response.data.infractores.map((infractor: InfractorNoRegistrado) => ({
                id: infractor.idInfractorNoRegistrado,
                nombre: infractor.nombreCompleto.split(" ")[0],
                apellidoPaterno: infractor.nombreCompleto.split(" ").slice(1, -1).join(" ") || "",
                apellidoMaterno: infractor.nombreCompleto.split(" ").pop() || "",
                telefono: infractor.telefono,
                correo: infractor.correo,
            }));
        }
        
        // Si la respuesta fue exitosa pero no hay datos
        if (response.success && (!response.data.infractores || response.data.infractores.length === 0)) {
            toast.info("No se encontró ningún infractor con esa identificación");
        }
        
        return [];
    } catch (error) {
        console.error("Error al buscar infractores no registrados por identificación:", error);
        toast.error("Error al buscar por identificación", {
            description: "Ocurrió un error al realizar la búsqueda. Intente nuevamente."
        });
        return [];
    }
};

export function SeccionInfractor({ form }: SeccionInfractorProps) {
    const tipoInfractor = form.watch("tipoInfractor");

    return (
        <motion.div 
            className="space-y-6"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
        >
            {/* Selector de tipo */}
            <motion.div 
                className="flex flex-col md:flex-row gap-5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.05 }}
            >
                <div className="w-full lg:w-2/5">
                    <h3 className="text-lg font-semibold">Datos del Infractor</h3>
                    <p className="text-sm text-muted-foreground">
                        Identifique a la persona que cometió la infracción
                    </p>
                </div>
                <div className="w-full">
                    <FormField
                        control={form.control}
                        name="tipoInfractor"
                        render={({ field }) => (
                            <FormItem>
                                <FormControl>
                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            variant={field.value === "contribuyente" ? "default" : "outline"}
                                            onClick={() => field.onChange("contribuyente")}
                                            className="flex items-center gap-3 p-4 py-6 transition-all duration-200 hover:shadow-sm lg:w-1/2"
                                        >
                                            <User className="h-4 w-4" />
                                            <div>
                                                <div className="font-medium">Contribuyente</div>
                                                <div className="text-xs opacity-80">Padron Oficial</div>
                                            </div>
                                        </Button>
                                        <Button
                                            type="button"
                                            variant={field.value === "noRegistrado" ? "default" : "outline"}
                                            onClick={() => field.onChange("noRegistrado")}
                                            className="flex items-center gap-3 p-4 py-6 transition-all duration-200 hover:shadow-sm lg:w-1/2"
                                        >
                                            <UserPlus className="h-4 w-4" />
                                            <div>
                                                <div className="font-medium">No Registrado</div>
                                                <div className="text-xs opacity-80">Capturar datos manualmente</div>
                                            </div>
                                        </Button>
                                    </div>
                                </FormControl>
                                <FormDescription>
                                    Seleccione si el infractor está registrado como contribuyente o no
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
            </motion.div>

            <AnimatePresence mode="wait">
            {tipoInfractor === "contribuyente" && (
                <SeccionBuscadorContribuyente form={form} />
            )}

            {tipoInfractor === "noRegistrado" && (
                <SeccionBuscadorNoRegistrado form={form} />
            )}
            </AnimatePresence>
        </motion.div>
    );
}

// ==================== CONTRIBUYENTE ====================
function SeccionBuscadorContribuyente({ form }: SeccionInfractorProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [searchResults, setSearchResults] = useState<Persona[]>([]);
    const [searchMode, setSearchMode] = useState<"nombre" | "razon-social" | "identificacion">("nombre");
    const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
    const [hasSearched, setHasSearched] = useState(false);

    useEffect(() => {
        try {
            const p = form.getValues("selectedPersona") as Persona | undefined;
            const s = form.getValues("selectedPersonaSource") as string | undefined;
            if (p && s === "contribuyente") {
                setSelectedPersona(p);
            }
        } catch {
            // noop
        }
    }, [form]);

    const handleSearch = async () => {
        if ((searchMode === "nombre" || searchMode === "razon-social") && searchQuery.length < 3) return;
        if (searchMode === "identificacion" && !searchQuery) return;

        setIsSearching(true);
        setHasSearched(true);
        try {
            let results: Persona[] = [];
            if (searchMode === "nombre") {
                results = await buscarContribuyentesPorNombre(searchQuery);
            } else if (searchMode === "razon-social") {
                results = await buscarContribuyentesPorRazonSocial(searchQuery);
            } else {
                // Modo identificación (CURP/RFC)
                results = await buscarContribuyentesPorIdentificacion(searchQuery);
            }
            setSearchResults(results);
        } finally {
            setIsSearching(false);
        }
    };

    const handleSelectPersona = (persona: Persona) => {
        setSelectedPersona(persona);
        form.setValue("selectedPersona", persona);
        form.setValue("selectedPersonaSource", "contribuyente");

        // ============ CAMPO REQUERIDO EN EL POST ============
        // Guardar el ID del contribuyente (campo que se envía en el JSON)
        form.setValue("idContribuyente", persona.id);

        // Guardar nombre para display (NO se envía en el POST)
        const nombreCompleto = persona.tipoPersona === "moral"
            ? persona.razonSocial || ""
            : `${persona.nombre} ${persona.apellidoPaterno || ""} ${persona.apellidoMaterno || ""}`.trim();
        form.setValue("contribuyenteNombre", nombreCompleto);

        // Vehículos se manejan por separado en SeccionVehiculo
        if (persona.vehiculo) {
            form.setValue("vehiculoId", persona.vehiculo.id);
            form.setValue("vehiculoPlacas", persona.vehiculo.placas);
            form.setValue("vehiculoMarca", persona.vehiculo.marca);
            form.setValue("vehiculoModelo", persona.vehiculo.modelo);
            form.setValue("vehiculoColor", persona.vehiculo.color);
            form.setValue("vehiculoAnio", persona.vehiculo.anio);
        } else {
            form.setValue("vehiculoId", "");
            form.setValue("vehiculoPlacas", "");
            form.setValue("vehiculoMarca", "");
            form.setValue("vehiculoModelo", "");
            form.setValue("vehiculoColor", "");
            form.setValue("vehiculoAnio", undefined);
        }

        setSearchQuery("");
        setSearchResults([]);
    };

    const handleClear = () => {
        setSelectedPersona(null);
        setSearchQuery("");
        setSearchResults([]);
        setHasSearched(false);

        // Limpiar ID del contribuyente (campo del POST)
        form.setValue("idContribuyente", "");

        // Limpiar campos de display
        form.setValue("contribuyenteNombre", "");
        form.setValue("selectedPersona", undefined);
        form.setValue("selectedPersonaSource", undefined);
        form.setValue("vehiculoId", "");
        form.setValue("vehiculoPlacas", "");
        form.setValue("vehiculoMarca", "");
        form.setValue("vehiculoModelo", "");
        form.setValue("vehiculoColor", "");
        form.setValue("vehiculoAnio", undefined);
    };

    return (
        <motion.div 
            className="space-y-4 p-4 border rounded-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
        >
            <div>
                <h4 className="font-medium">Buscar Contribuyente</h4>
                <p className="text-sm text-muted-foreground">Busque por nombre (físicas), razón social (morales) o identificación</p>
            </div>

            <div className="space-y-3">
                <div className="flex items-center gap-2">
                    <div className="text-xs text-muted-foreground">Buscar por:</div>
                    <Button
                        size="sm"
                        variant={searchMode === "nombre" ? "default" : "outline"}
                        onClick={() => {
                            setSearchMode("nombre");
                            setSearchQuery("");
                            setSearchResults([]);
                            setHasSearched(false);
                        }}
                    >
                        Nombre
                    </Button>
                    <Button
                        size="sm"
                        variant={searchMode === "razon-social" ? "default" : "outline"}
                        onClick={() => {
                            setSearchMode("razon-social");
                            setSearchQuery("");
                            setSearchResults([]);
                            setHasSearched(false);
                        }}
                    >
                        Razón Social
                    </Button>
                    <Button
                        size="sm"
                        variant={searchMode === "identificacion" ? "default" : "outline"}
                        onClick={() => {
                            setSearchMode("identificacion");
                            setSearchQuery("");
                            setSearchResults([]);
                            setHasSearched(false);
                        }}
                    >
                        Identificación
                    </Button>
                </div>

                <div className="flex gap-2">
                    <Input
                        placeholder={
                            searchMode === "nombre"
                                ? "Ingrese nombre de persona física (mín. 3 caracteres)..."
                                : searchMode === "razon-social"
                                ? "Ingrese razón social de empresa (mín. 3 caracteres)..."
                                : "Ingrese CURP (18 chars) o RFC (12-13 chars)..."
                        }
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setSearchResults([]);
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                const isValid = (searchMode === "nombre" || searchMode === "razon-social") ? searchQuery.length >= 3 : searchQuery.length > 0;
                                if (isValid && !isSearching) {
                                    handleSearch();
                                }
                            }
                        }}
                    />
                    <Button
                        type="button"
                        onClick={handleSearch}
                        disabled={isSearching || ((searchMode === "nombre" || searchMode === "razon-social") ? searchQuery.length < 3 : !searchQuery)}
                    >
                        {isSearching ? (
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
                {searchResults.length > 0 && (
                    <motion.div 
                        className="space-y-2 max-h-64 overflow-y-auto"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        <p className="text-sm font-medium">{searchResults.length} resultado(s) encontrado(s)</p>
                        {searchResults.map((item) => (
                            <Card
                                key={item.id}
                                className="p-3 cursor-pointer hover:bg-primary/5 hover:border-primary/50 transition-all"
                                onClick={() => handleSelectPersona(item)}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        {/* Nombre o Razón Social */}
                                        <p className="font-medium truncate">
                                            {item.tipoPersona === "moral"
                                                ? item.razonSocial
                                                : `${item.nombre} ${item.apellidoPaterno || ""} ${item.apellidoMaterno || ""}`.trim()
                                            }
                                        </p>

                                        {/* Datos compactos en línea */}
                                        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground mt-1">
                                            {item.tipoPersona && (
                                                <span className="font-medium">
                                                    {item.tipoPersona === "fisica" ? "Física" : "Moral"}
                                                </span>
                                            )}
                                            {item.genero && item.tipoPersona === "fisica" && (
                                                <span>
                                                    {item.genero === "M" ? "♂ Masculino" : "♀ Femenino"}
                                                </span>
                                            )}
                                            {item.rfc && (
                                                <span>
                                                    <span className="font-semibold">RFC:</span> {item.rfc}
                                                </span>
                                            )}
                                            {item.curp && (
                                                <span>
                                                    <span className="font-semibold">CURP:</span> {item.curp}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleSelectPersona(item);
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

                {hasSearched && !isSearching && searchResults.length === 0 && (
                    <motion.div 
                        className="text-sm text-muted-foreground text-center py-4 border rounded-lg bg-muted/50"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        No se encontraron resultados
                    </motion.div>
                )}
                </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
            {selectedPersona && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                >
                <Card className="p-4 bg-primary/5 border-primary/20">
                    <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                            <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                                <p className="font-medium">Contribuyente Seleccionado</p>
                                <p className="text-sm mt-1 truncate">
                                    {selectedPersona.tipoPersona === "moral"
                                        ? selectedPersona.razonSocial
                                        : `${selectedPersona.nombre} ${selectedPersona.apellidoPaterno || ""} ${selectedPersona.apellidoMaterno || ""}`.trim()
                                    }
                                </p>
                                <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground mt-2">
                                    {selectedPersona.tipoPersona && (
                                        <span className="font-medium">
                                            {selectedPersona.tipoPersona === "fisica" ? "Persona Física" : "Persona Moral"}
                                        </span>
                                    )}
                                    {selectedPersona.genero && selectedPersona.tipoPersona === "fisica" && (
                                        <span>
                                            {selectedPersona.genero === "M" ? "♂ Masculino" : "♀ Femenino"}
                                        </span>
                                    )}
                                    {selectedPersona.rfc && (
                                        <span>
                                            <span className="font-semibold">RFC:</span> {selectedPersona.rfc}
                                        </span>
                                    )}
                                    {selectedPersona.curp && (
                                        <span>
                                            <span className="font-semibold">CURP:</span> {selectedPersona.curp}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <Button type="button" variant="ghost" size="sm" onClick={handleClear} className="flex-shrink-0">
                            Cambiar
                        </Button>
                    </div>
                </Card>
                </motion.div>
            )}
            </AnimatePresence>
        </motion.div>
    );
}

// ==================== NO REGISTRADO ====================
function SeccionBuscadorNoRegistrado({ form }: SeccionInfractorProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [searchResults, setSearchResults] = useState<Persona[]>([]);
    const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
    const [modoManual, setModoManual] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [searchMode, setSearchMode] = useState<"nombre" | "identificacion">("nombre");
    const [tipoIdentificacion, setTipoIdentificacion] = useState<"licencia" | "ine" | "pasaporte">("ine");
    const [isCreating, setIsCreating] = useState(false);
    const [clasificaciones, setClasificaciones] = useState<IGetClasificacionLicenciaResponse[]>([]);
    const manualFirstInputRef = useRef<HTMLInputElement | null>(null);

    // Cargar clasificaciones de licencias al montar el componente
    useEffect(() => {
        async function fetchClasificaciones() {
            try {
                const response = await getClasificacionLicencias(1, 100);
                if (!response.error && response.data) {
                    setClasificaciones(response.data);
                }
            } catch (error) {
                console.error("Error al cargar clasificaciones:", error);
            }
        }
        fetchClasificaciones();
    }, []);

    useEffect(() => {
        try {
            const p = form.getValues("selectedPersona") as Persona | undefined;
            const s = form.getValues("selectedPersonaSource") as string | undefined;
            if (p && s === "noRegistrado") {
                setSelectedPersona(p);
            }
        } catch {
            // noop
        }
    }, [form]);

    const handleSearch = async () => {
        if (searchMode === "nombre") {
            if (searchQuery.length < 3) return;
            setIsSearching(true);
            setHasSearched(true);
            try {
                const results = await buscarNoRegistrados(searchQuery);
                setSearchResults(results);
            } finally {
                setIsSearching(false);
            }
        } else {
            if (!searchQuery) return;
            setIsSearching(true);
            setHasSearched(true);
            try {
                const results = await buscarNoRegistradosPorIdentificacion(tipoIdentificacion, searchQuery);
                setSearchResults(results);
            } finally {
                setIsSearching(false);
            }
        }
    };

    const handleSelectPersona = (persona: Persona) => {
        setSelectedPersona(persona);
        setModoManual(false);
        form.setValue("selectedPersona", persona);
        form.setValue("selectedPersonaSource", "noRegistrado");

        // ============ CAMPO REQUERIDO EN EL POST ============
        // Guardar el ID del infractor no registrado (campo que se envía en el JSON)
        form.setValue("idInfractorNoRegistrado", persona.id);

        // Guardar campos para display (NO se envían en el POST)
        form.setValue("infractorNombre", persona.nombre || "");
        form.setValue("infractorApellidoPaterno", persona.apellidoPaterno || "");
        form.setValue("infractorApellidoMaterno", persona.apellidoMaterno || "");
        form.setValue("infractorCURP", persona.curp || "");

        setSearchQuery("");
        setSearchResults([]);
    };

    const handleAgregarNuevo = () => {
        setModoManual(true);
        setSelectedPersona(null);
        setSearchQuery("");
        setSearchResults([]);
        if (searchQuery.trim()) {
            form.setValue("infractorNombre", searchQuery.trim());
        }
        setTimeout(() => {
            manualFirstInputRef.current?.focus();
        }, 50);
    };

    const handleClear = () => {
        setSelectedPersona(null);
        setModoManual(false);
        setSearchQuery("");
        setSearchResults([]);
        setHasSearched(false);

        // Limpiar ID del infractor no registrado (campo del POST)
        form.setValue("idInfractorNoRegistrado", "");

        // Limpiar campos de display
        form.setValue("infractorNombre", "");
        form.setValue("infractorApellidoPaterno", "");
        form.setValue("infractorApellidoMaterno", "");
        form.setValue("infractorCURP", "");
        form.setValue("infractorTelefono", "");
        form.setValue("infractorCorreo", "");
        form.setValue("infractorFechaNacimiento", "");
        form.setValue("infractorGenero", "");
        form.setValue("infractorTipoIdentificacion", "");
        form.setValue("infractorNumeroIdentificacion", "");
        form.setValue("infractorIdClasificacionLicencia", "");
        form.setValue("infractorFechaExpiracionLicencia", "");
        form.setValue("infractorObservaciones", "");
        form.setValue("selectedPersona", undefined);
        form.setValue("selectedPersonaSource", undefined);
    };

    // Función para crear un nuevo infractor no registrado
    const handleCrearInfractor = async (e?: React.MouseEvent) => {
        // Prevenir que se ejecute el submit del formulario padre
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }

        try {
            // Validar campos requeridos
            const nombre = form.getValues("infractorNombre");
            const apellidoPaterno = form.getValues("infractorApellidoPaterno");
            const apellidoMaterno = form.getValues("infractorApellidoMaterno");
            const tipoIdent = (form.getValues("infractorTipoIdentificacion") || "ine") as "licencia" | "ine" | "pasaporte";
            const numeroIdent = form.getValues("infractorNumeroIdentificacion");
            const idClasifLicencia = form.getValues("infractorIdClasificacionLicencia");
            const fechaExpLicencia = form.getValues("infractorFechaExpiracionLicencia");

            if (!nombre || !nombre.trim()) {
                toast.error("El nombre es requerido");
                return;
            }

            if (!numeroIdent || !numeroIdent.trim()) {
                toast.error("El número de identificación es requerido");
                return;
            }

            const nombreCompleto = `${nombre} ${apellidoPaterno || ""} ${apellidoMaterno || ""}`.trim();

            const payload: CreateInfractorNoRegistradoPayload = {
                tipoIdentificacion: tipoIdent,
                numeroIdentificacion: numeroIdent,
                nombreCompleto: nombreCompleto,
                fechaNacimiento: form.getValues("infractorFechaNacimiento") || undefined,
                genero: form.getValues("infractorGenero") || undefined,
                telefono: form.getValues("infractorTelefono") || undefined,
                correo: form.getValues("infractorCorreo") || undefined,
                observaciones: form.getValues("infractorObservaciones") || undefined,
                ...(idClasifLicencia && { idClasificacionLicencia: parseInt(idClasifLicencia) }),
                ...(fechaExpLicencia && { fechaExpiracionLicencia: fechaExpLicencia }),
                idUsuarioCreacion: "", // Se sobrescribe con el usuario actual en la acción
            };

            setIsCreating(true);
            const response = await createInfractorNoRegistrado(payload);

            if (response.success) {
                console.log("✅ Infractor creado:", response.data.idInfractorNoRegistrado);
                toast.success("Infractor creado exitosamente");

                // Crear objeto Persona con los datos del infractor creado
                const nuevaPersona: Persona = {
                    id: response.data.idInfractorNoRegistrado,
                    nombre: nombre,
                    apellidoPaterno: apellidoPaterno || "",
                    apellidoMaterno: apellidoMaterno || "",
                    telefono: response.data.telefono || "",
                    correo: response.data.correo || "",
                };

                // Seleccionar automáticamente el infractor recién creado
                handleSelectPersona(nuevaPersona);
            } else {
                toast.error(response.message || "Error al crear el infractor");
            }
        } catch (error) {
            console.error("❌ Error al crear infractor:", error);
            toast.error(error instanceof Error ? error.message : "Error al crear el infractor");
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <motion.div 
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
        >
            {/* Búsqueda */}
            <div className="space-y-4 p-4 border rounded-lg">
                <div>
                    <h4 className="font-medium">Buscar Infractor (no registrado)</h4>
                    <p className="text-sm text-muted-foreground">Busque por nombre o número de identificación</p>
                </div>

                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <div className="text-xs text-muted-foreground">Buscar por:</div>
                        <Button
                            size="sm"
                            variant={searchMode === "nombre" ? "default" : "outline"}
                            onClick={() => {
                                setSearchMode("nombre");
                                setSearchQuery("");
                                setSearchResults([]);
                                setHasSearched(false);
                            }}
                        >
                            Nombre
                        </Button>
                        <Button
                            size="sm"
                            variant={searchMode === "identificacion" ? "default" : "outline"}
                            onClick={() => {
                                setSearchMode("identificacion");
                                setSearchQuery("");
                                setSearchResults([]);
                                setHasSearched(false);
                            }}
                        >
                            Identificación
                        </Button>
                    </div>

                    {searchMode === "identificacion" && (
                        <div className="flex gap-2">
                            <Select 
                                value={tipoIdentificacion} 
                                onValueChange={(value) => setTipoIdentificacion(value as "licencia" | "ine" | "pasaporte")}
                            >
                                <SelectTrigger className="w-40">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ine">INE</SelectItem>
                                    <SelectItem value="pasaporte">Pasaporte</SelectItem>
                                    <SelectItem value="licencia">Licencia</SelectItem>
                                </SelectContent>
                            </Select>
                            <Input
                                placeholder="Ingrese número de identificación..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setSearchResults([]);
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        if (searchQuery && !isSearching) {
                                            handleSearch();
                                        }
                                    }
                                }}
                            />
                        </div>
                    )}

                    {searchMode === "nombre" && (
                        <Input
                            placeholder="Ingrese nombre completo (mín. 3 caracteres)..."
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setSearchResults([]);
                            }}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault();
                                    if (searchQuery.length >= 3 && !isSearching) {
                                        handleSearch();
                                    }
                                }
                            }}
                        />
                    )}

                    <div className="flex gap-2">
                        <Button
                            type="button"
                            onClick={handleSearch}
                            disabled={isSearching || (searchMode === "nombre" ? searchQuery.length < 3 : !searchQuery)}
                            className="w-full"
                        >
                            {isSearching ? (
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
                    {searchResults.length > 0 && (
                        <motion.div 
                            className="space-y-2 max-h-64 overflow-y-auto"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            <p className="text-sm font-medium">{searchResults.length} resultado(s) encontrado(s)</p>
                            {searchResults.map((item) => (
                                <Card key={item.id} className="p-3 cursor-pointer hover:bg-primary/5 hover:border-primary/50 transition-all" onClick={() => handleSelectPersona(item)}>
                                    <div className="flex items-start justify-between">
                                        <div className="flex justify-between">
                                            <p className="font-medium">{item.nombre} {item.apellidoPaterno} {item.apellidoMaterno}</p>
                                            <div className="flex gap-5 ml-5 text-xs text-muted-foreground space-y-0.5 mt-1">
                                                {item.telefono && <p><span className="font-bold">Teléfono: </span> {item.telefono}</p>}
                                                {item.correo && <p><span className="font-bold">Correo: </span> {item.correo}</p>}
                                            </div>
                                        </div>
                                        <Button type="button" variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleSelectPersona(item); }}>
                                            Seleccionar
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </motion.div>
                    )}

                    {hasSearched && !isSearching && searchResults.length === 0 && !selectedPersona && (
                        <motion.div 
                            className="text-sm text-muted-foreground text-center py-4 border rounded-lg bg-muted/50 space-y-2"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <div>No se encontraron resultados</div>
                            <Button type="button" onClick={handleAgregarNuevo}>
                                Agregar nuevo infractor
                            </Button>
                        </motion.div>
                    )}
                    </AnimatePresence>
                </div>

                <AnimatePresence mode="wait">
                {selectedPersona && !modoManual && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                    <Card className="p-4 bg-primary/5 border-primary/20">
                        <div className="flex items-start justify-between">
                            <div className="flex items-start gap-3 flex-1">
                                <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                    <p className="font-medium">Infractor Seleccionado</p>
                                    <p className="text-sm mt-1">{selectedPersona.nombre} {selectedPersona.apellidoPaterno} {selectedPersona.apellidoMaterno}</p>
                                    <div className="text-xs text-muted-foreground mt-2 space-y-0.5">
                                        {selectedPersona.curp && <p>CURP: {selectedPersona.curp}</p>}
                                        {selectedPersona.telefono && <p>Teléfono: {selectedPersona.telefono}</p>}
                                        {selectedPersona.correo && <p>Correo: {selectedPersona.correo}</p>}
                                    </div>
                                </div>
                            </div>
                            <Button type="button" variant="ghost" size="sm" onClick={handleClear}>
                                Cambiar
                            </Button>
                        </div>
                    </Card>
                    </motion.div>
                )}
                </AnimatePresence>
            </div>

            {/* Captura manual - SIEMPRE mostrar los botones de control */}
            <motion.div 
                className="space-y-4 p-4 border rounded-lg"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.15 }}
            >
                <div className="flex items-center justify-between">
                    <div>
                        <h4 className="font-medium mb-1">Datos del Infractor</h4>
                        <p className="text-xs text-muted-foreground">Complete los campos requeridos para registrar al infractor</p>
                    </div>
                    {modoManual && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                setModoManual(false);
                                handleClear();
                            }}
                        >
                            Cancelar captura
                        </Button>
                    )}
                    {!modoManual && !selectedPersona && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleAgregarNuevo}
                        >
                            <UserPlus className="h-4 w-4 mr-2" />
                            Capturar manualmente
                        </Button>
                    )}
                </div>

                {/* Mostrar formulario solo si estamos en modo manual */}
                <AnimatePresence mode="wait">
                {modoManual && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Nombre */}
                            <FormField
                                control={form.control}
                                name="infractorNombre"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nombre(s) *</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="Ingrese nombre(s)"
                                                value={field.value || ""}
                                                onChange={(e) => {
                                                    field.onChange(e.target.value);
                                                }}
                                                ref={(el) => {
                                                    manualFirstInputRef.current = el as HTMLInputElement | null;
                                                }}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Apellido Paterno */}
                            <FormField
                                control={form.control}
                                name="infractorApellidoPaterno"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Apellido Paterno</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="Ingrese apellido paterno"
                                                {...field}
                                                value={field.value || ""}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Apellido Materno */}
                            <FormField
                                control={form.control}
                                name="infractorApellidoMaterno"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Apellido Materno</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="Ingrese apellido materno"
                                                {...field}
                                                value={field.value || ""}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Tipo de Identificación */}
                            <FormField
                                control={form.control}
                                name="infractorTipoIdentificacion"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tipo de Identificación *</FormLabel>
                                        <Select
                                            onValueChange={field.onChange}
                                            defaultValue={field.value}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Seleccione tipo de identificación" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="ine">INE</SelectItem>
                                                <SelectItem value="pasaporte">Pasaporte</SelectItem>
                                                <SelectItem value="licencia">Licencia</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Número de Identificación */}
                            <FormField
                                control={form.control}
                                name="infractorNumeroIdentificacion"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Número de Identificación *</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="Ingrese número de identificación"
                                                {...field}
                                                value={field.value || ""}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Clasificación de Licencia - solo si tipo es "licencia" */}
                            {form.watch("infractorTipoIdentificacion") === "licencia" && (
                                <FormField
                                    control={form.control}
                                    name="infractorIdClasificacionLicencia"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Clasificación de Licencia</FormLabel>
                                            <Select
                                                onValueChange={field.onChange}
                                                value={field.value || ""}
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccione clasificación" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {clasificaciones.map((clasificacion) => (
                                                        <SelectItem 
                                                            key={clasificacion.idClasificacionLicencia} 
                                                            value={clasificacion.idClasificacionLicencia.toString()}
                                                        >
                                                            {clasificacion.nombre}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}

                            {/* Fecha de Expiración Licencia - solo si tipo es "licencia" */}
                            {form.watch("infractorTipoIdentificacion") === "licencia" && (
                                <FormField
                                    control={form.control}
                                    name="infractorFechaExpiracionLicencia"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Fecha de Expiración de Licencia</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="date"
                                                    {...field}
                                                    value={field.value || ""}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}

                            {/* Fecha de Nacimiento */}
                            <FormField
                                control={form.control}
                                name="infractorFechaNacimiento"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Fecha de Nacimiento</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="date"
                                                {...field}
                                                value={field.value || ""}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Género */}
                            <FormField
                                control={form.control}
                                name="infractorGenero"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Género</FormLabel>
                                        <Select
                                            onValueChange={field.onChange}
                                            value={field.value || ""}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Seleccione género" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="M">Masculino</SelectItem>
                                                <SelectItem value="F">Femenino</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Teléfono */}
                            <FormField
                                control={form.control}
                                name="infractorTelefono"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Teléfono</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="Ingrese número de teléfono"
                                                {...field}
                                                value={field.value || ""}
                                                maxLength={10}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Correo */}
                            <FormField
                                control={form.control}
                                name="infractorCorreo"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Correo Electrónico</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="email"
                                                placeholder="Ingrese correo electrónico"
                                                {...field}
                                                value={field.value || ""}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        {/* Observaciones - campo completo */}
                        <FormField
                            control={form.control}
                            name="infractorObservaciones"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Observaciones</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="Ingrese observaciones adicionales"
                                            {...field}
                                            value={field.value || ""}
                                        />
                                    </FormControl>
                                    <FormDescription>
                                        Información adicional que pueda ser relevante
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Botones de acción */}
                        <div className="flex justify-end gap-2 pt-4 border-t">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setModoManual(false);
                                    handleClear();
                                }}
                                disabled={isCreating}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="button"
                                onClick={(e) => handleCrearInfractor(e)}
                                disabled={isCreating}
                                variant="save"
                            >
                                {isCreating ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Guardando...
                                    </>
                                ) : (
                                    <>
                                        <UserPlus className="h-4 w-4 mr-2" />
                                        Guardar Infractor
                                    </>
                                )}
                            </Button>
                        </div>
                    </motion.div>
                )}
                </AnimatePresence>
            </motion.div>
        </motion.div>
    );
}
