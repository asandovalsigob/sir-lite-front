"use client";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { motion, AnimatePresence } from "motion/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Car,
    ChevronDown,
    FileText,
    ImageIcon,
    ListChecks,
    MapPin,
    Save,
    User,
    X
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
    // useCallback,
    useEffect,
    useRef,
    useState
} from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

// =============== IMPORTS DE SECCIONES ====================
import { EvidenciasUploader } from "@/components/infracciones/captura/EvidenciasUploader";
import { EvidenciasListado } from "@/components/infracciones/captura/EvidenciasListado";
import { ResumenInfraccion } from "@/components/infracciones/captura/ResumenInfraccion";
import { SeccionConcepto } from "@/components/infracciones/captura/secciones/SeccionConcepto";
import { SeccionInfractor } from "@/components/infracciones/captura/secciones/SeccionInfractor";
import { SeccionTipoInfraccion } from "@/components/infracciones/captura/secciones/SeccionTipoInfraccion";
import { SeccionUbicacion } from "@/components/infracciones/captura/secciones/SeccionUbicacion";
import { SeccionVehiculo } from "@/components/infracciones/captura/secciones/SeccionVehiculo";
import { ConceptoInfraccion } from "@/interfaces/vehicular/infraccionInterfaces";
import { IGetConceptoAdeudoResponse } from "@/interfaces/conceptosAdeudoInterfaces";
import { IGetCategoriaEvidenciaResponse } from "@/interfaces/categoriasEvidenciaInterfaces";
import { useInfraccionState } from "@/contexts/InfraccionContext";
import { EvidenciaLocal, IEvidencia } from "@/interfaces/vehicular/evidenciasInterface";

// =============== IMPORTS DE SERVER ACTIONS ====================
import { createInfraccionConceptosSimplificado } from "@/actions/infraccionConceptosActions";
import { postInfraccion, patchInfraccion } from "@/actions/infraccionesActions";
import { uploadEvidenciaToInfraccion, getEvidenciasInfraccion } from "@/actions/evidenciasActions";
import { infraccionSchema } from "@/schemas/infracciones/infraccionesSchemas";

export type InfraccionFormData = z.infer<typeof infraccionSchema>;



// =============== INTERFACES ====================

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

interface NuevoFormularioInfraccionProps {
    tiposInfraccion: TipoInfraccionBackend[] | ConceptoInfraccion[]; // Los tipos/conceptos de infracción (ESTAC-01, VEL-01, etc.)
    conceptosAdeudo: IGetConceptoAdeudoResponse[]; // Catálogo de conceptos de adeudo para la sección de conceptos
    valorUmaVigente?: number; // Valor vigente de la UMA
    categoriasEvidencia?: IGetCategoriaEvidenciaResponse[]; // Categorías de evidencia cargadas desde la page
}


// =============== COMPONENTE PRINCIPAL ====================

export function NuevoFormularioInfraccion({
    tiposInfraccion,
    conceptosAdeudo,
    valorUmaVigente = 113.14,
    categoriasEvidencia = [],
}: NuevoFormularioInfraccionProps) {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("tipo");
    const [showCancelDialog, setShowCancelDialog] = useState(false);
    const [showRetiroGarantiaDialog, setShowRetiroGarantiaDialog] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [folioInfraccion, setFolioInfraccion] = useState<string | null>(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // =============== ESTADO GLOBAL DE INFRACCIÓN ====================
    const { idInfraccion, setIdInfraccion, setIsDirty, setIsSaving, setLastSavedData, resetInfraccion } = useInfraccionState();

    // =============== FORM SETUP ====================
    const form = useForm({
        resolver: zodResolver(infraccionSchema),
        mode: "onBlur", // Solo validar cuando el usuario sale del campo (no en tiempo real)
        defaultValues: {
            // Campos del POST
            // folio: "",
            fechaHora: new Date().toISOString(),
            folioBoleta: "",
            pruebaAlcoholemia: false,
            resultadoPruebaAlcoholemia: null,
            idContribuyente: null,
            idInfractorNoRegistrado: null,
            idTipoInfraccion: undefined,
            idVehiculoInfraccion: null,
            idDireccionInfraccion: null,
            idOficial: undefined,
            idPatrulla: undefined,
            idEstado: 1,
            idCanalRegistro: 1,
            montoInfraccion: 0,
            observacionesGenerales: "",
            observacionesInfraccion: "",
            montoConDescuento: 0,
            idUsuarioCreacion: null,

            // Campos auxiliares
            tipoInfractor: "contribuyente" as const,
            requiereVehiculo: undefined,
            tipoMulta: undefined,

            // Datos de display (no se envían)
            contribuyenteNombre: "",
            infractorNombre: "",
            infractorApellidoPaterno: "",
            infractorApellidoMaterno: "",
            infractorCURP: "",
            infractorTelefono: "",
            infractorCorreo: "",
            infractorFechaNacimiento: "",
            infractorGenero: "",
            infractorTipoIdentificacion: "INE",
            infractorNumeroIdentificacion: "",
            infractorObservaciones: "",
            ubicacionTexto: "",
            latitud: undefined,
            longitud: undefined,
            calle: "",
            numeroExterior: "",
            numeroInterior: "",
            entreCalle1: "",
            entreCalle2: "",
            colonia: "",
            municipio: "",
            estado: "",
            codigoPostal: "",
            referencias: "",
            oficialNombre: "",
            oficialNumeroPlaca: "",
            patrullaNumero: "",
            tipoVehiculo: "noRegistrado" as const,
            tipoIdentificacion: "placas" as const,
            vehiculoId: undefined,
            vehiculoPlacas: "",
            vehiculoMarca: "",
            vehiculoModelo: "",
            vehiculoAnio: undefined,
            vehiculoColor: "",

            // Nuevos campos del modelo de vehículos
            tipoVehiculoCapturado: "",
            vin: "",
            anioPermiso: undefined,
            lugarExpedicion: "",
            tipoServicio: "",
            usoVehiculoCapturado: "",
            idEstadoExpedicion: undefined,

            // Persistencia
            selectedPersona: undefined,
            selectedPersonaSource: undefined,
            selectedVehicle: undefined,
            selectedVehicleSource: undefined,
            selectedColonia: undefined,
            selectedDireccion: undefined,
            oficial: undefined,
            patrulla: undefined,
            conceptos: [],
            umaValues: {},
            tieneMalComportamiento: false,
            motivoMalComportamiento: "",
            evidencias: undefined,
            activeTab: "tipo",
        },
    });

    // console.log("🚦 Form values:", form.getValues());

    const tipoMulta = form.watch("tipoMulta");

    // =============== FUNCIÓN DE VALIDACIÓN COMPREHENSIVA DE CAMPOS ====================
    // Esta función recorre todos los campos y verifica cuáles tienen valores guardados
    // const validarTodosLosCampos = useCallback(() => {
    //     const valores = form.getValues();
    //     console.log("🚀 ~ NuevoFormularioInfraccion ~ valores:", valores)

    //     console.log("\n🔍 =============== VALIDACIÓN COMPLETA DE CAMPOS ===============");
    //     console.log("📊 Valores actuales del formulario:", JSON.stringify(valores, null, 2));

    //     // Validar cada sección
    //     const validaciones = {
    //         tipo: {
    //             folioBoleta: valores.folioBoleta && valores.folioBoleta.trim() !== "",
    //             tipoMulta: !!valores.tipoMulta,
    //         },
    //         infractor: {
    //             tipoInfractor: !!valores.tipoInfractor,
    //             idContribuyente: valores.tipoInfractor === "contribuyente" ? !!valores.idContribuyente : true,
    //             infractorNombre: valores.tipoInfractor === "noRegistrado" ? !!valores.infractorNombre : true,
    //         },
    //         vehiculo: {
    //             tipoVehiculo: (valores.tipoMulta === "VEICULAR" || valores.tipoMulta === "VEI-NO-INF") ? !!valores.tipoVehiculo : true,
    //             vehiculoId: (valores.tipoMulta === "VEICULAR" || valores.tipoMulta === "VEI-NO-INF") ? !!valores.vehiculoId : true,
    //             vehiculoPlacas: (valores.tipoMulta === "VEICULAR" || valores.tipoMulta === "VEI-NO-INF") ? !!valores.vehiculoPlacas : true,
    //         },
    //         ubicacion: {
    //             ubicacionTexto: !!valores.ubicacionTexto && valores.ubicacionTexto.trim() !== "",
    //             calle: !!valores.calle && valores.calle.trim() !== "",
    //             colonia: !!valores.colonia && valores.colonia.trim() !== "",
    //             municipio: !!valores.municipio && valores.municipio.trim() !== "",
    //             estado: !!valores.estado && valores.estado.trim() !== "",
    //             codigoPostal: !!valores.codigoPostal && valores.codigoPostal.trim() !== "",
    //             idDireccionInfraccion: !!valores.idDireccionInfraccion && valores.idDireccionInfraccion.trim() !== "",
    //         },
    //         personal: {
    //             idOficial: !!valores.idOficial && valores.idOficial.trim() !== "",
    //             idPatrulla: true, // Opcional
    //         },
    //         concepto: {
    //             conceptos: Array.isArray(valores.conceptos) && valores.conceptos.length > 0,
    //             montoInfraccion: (valores.montoInfraccion ?? 0) > 0,
    //             observacionesGenerales: valores.observacionesGenerales && valores.observacionesGenerales.length >= 10,
    //         },
    //     };

    //     // Loguear validaciones por sección
    //     Object.entries(validaciones).forEach(([seccion, campos]) => {
    //         console.log(`\n📋 Sección: ${seccion.toUpperCase()}`);
    //         Object.entries(campos).forEach(([campo, valido]) => {
    //             const valor = valores[campo as keyof typeof valores];
    //             const valorStr = JSON.stringify(valor) || "undefined";
    //             console.log(`   ${valido ? "✅" : "❌"} ${campo}: ${valido ? "OK" : "FALTA"} (valor: ${valorStr.substring(0, 50)})`);
    //         });
    //     });

    //     console.log("\n🔍 =============== FIN DE VALIDACIÓN ===============\n");
    // }, [form]);

    // =============== EFECTO PARA VALIDAR AL CAMBIAR TAB ====================
    useEffect(() => {
        // console.log(`📍 Tab cambiado a: ${activeTab}`);
        // Actualizar el valor de activeTab en el formulario para validación condicional
        form.setValue("activeTab", activeTab);
        // validarTodosLosCampos();
    }, [
        activeTab,
        // validarTodosLosCampos, 
        form
    ]);

    // =============== EFECTO PARA CERRAR DROPDOWN AL HACER CLICK FUERA ====================
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        }

        if (isDropdownOpen) {
            document.addEventListener("mousedown", handleClickOutside);
            return () => {
                document.removeEventListener("mousedown", handleClickOutside);
            };
        }
    }, [isDropdownOpen]);
    // Basada directamente en el código del tipo de infracción (valores fijos del backend)
    // Esta lógica es extensible: solo agregar nuevos códigos según sea necesario

    const getTabsVisibilityByTipoMulta = (codigo: string | undefined) => {
        if (!codigo) return { mostrarInfractor: false, mostrarVehiculo: false };

        switch (codigo) {
            case "VEICULAR":
            case "VEHICULAR":
            case "VEIHCULAR":
                // Vehicular: muestra AMBAS tabs (Infractor + Vehículo)
                return { mostrarInfractor: true, mostrarVehiculo: true };

            case "VEI-NO-INF":
                // Vehicular sin infractor: SOLO Vehículo
                return { mostrarInfractor: false, mostrarVehiculo: true };

            case "PEATONAL":
                // Peatonal: SOLO Infractor
                return { mostrarInfractor: true, mostrarVehiculo: false };

            default:
                // Fallback: si llega un nuevo tipo, mostrar ambas por seguridad
                return { mostrarInfractor: true, mostrarVehuniculo: true };
        }
    };

    const { mostrarInfractor, mostrarVehiculo } = getTabsVisibilityByTipoMulta(tipoMulta);

    // =============== EFECTO PARA MANEJAR VEI-NO-INF ====================
    useEffect(() => {
        // Cuando se selecciona "VEI-NO-INF", cambiar automáticamente a tipoInfractor "noRegistrado"
        // y cambiar a la tab de vehículo si está en la tab de infractor
        if (tipoMulta === "VEI-NO-INF") {
            form.setValue("tipoInfractor", "noRegistrado");
            if (activeTab === "infractor") {
                setActiveTab("vehiculo");
            }
        }
    }, [tipoMulta, form, activeTab]);

    const tipoInfractor = form.watch("tipoInfractor");
    // const idContribuyente = form.watch("idContribuyente");
    // const infractorNombre = form.watch("infractorNombre");
    // const vehiculoId = form.watch("vehiculoId");
    // const ubicacionTexto = form.watch("ubicacionTexto");
    // const idDireccionInfraccion = form.watch("idDireccionInfraccion");
    const idOficial = form.watch("idOficial");
    const idPatrulla = form.watch("idPatrulla");

    // Verificar si el formulario está completo para habilitar el botón de guardar
    const folioBoleta = form.watch("folioBoleta");
    const fechaHora = form.watch("fechaHora");

    const isFormComplete =
        // Campos básicos mínimos para crear la infracción (ahora incluye oficial y patrulla)
        folioBoleta &&
        folioBoleta.trim() !== "" &&
        tipoMulta &&
        fechaHora &&
        fechaHora.trim() !== "" &&
        idOficial &&
        (typeof idOficial === 'number' ? true : String(idOficial).trim() !== "") &&
        idPatrulla &&
        (typeof idPatrulla === 'number' ? true : String(idPatrulla).trim() !== "");
    // =============== HANDLERS ====================
    const handleCancel = () => {
        setShowCancelDialog(true);
    };

    const confirmCancel = () => {
        form.reset();
        resetInfraccion();
        router.push("/infracciones/captura");
    };

    // =============== HANDLER PARA SUBIR EVIDENCIAS (INDEPENDIENTE DEL FORMULARIO) ====================
    const handleUploadEvidencias = async () => {
        if (!idInfraccion) {
            console.warn(`⚠️ No hay ID de infracción para subir evidencias`);
            toast.error("Crear infracción primero", {
                description: "Debe crear la infracción antes de subir evidencias",
            });
            return;
        }

        if (evidencias.length === 0) {
            console.log(`ℹ️ No hay evidencias para subir`);
            toast.info("Sin evidencias", { description: "Selecciona archivos para subir" });
            return;
        }

        setIsSubmitting(true);

        try {
            // console.log(`\n📸 =============== INICIANDO SUBIDA DE EVIDENCIAS ===============`);
            // console.log(`📊 Total de archivos: ${evidencias.length}`);
            // console.log(`📌 Infracción ID: ${idInfraccion}`);

            let subidas = 0;
            let fallidas = 0;
            const erroresDetallados: string[] = [];

            // Subir cada evidencia individualmente
            for (let i = 0; i < evidencias.length; i++) {
                const evidencia = evidencias[i];
                try {
                    // console.log(`\n📤 [${i + 1}/${evidencias.length}] Procesando: ${evidencia.file.name}`);

                    // Validar categoría
                    if (!evidencia.idCategoriaEvidencia) {
                        // console.warn(`   ⚠️ SIN CATEGORÍA SELECCIONADA`);
                        fallidas++;
                        erroresDetallados.push(`${evidencia.file.name}: Debe seleccionar una categoría de evidencia`);
                        continue;
                    }

                    // console.log(`   ✓ Categoría: ${evidencia.idCategoriaEvidencia}`);
                    // console.log(`   ✓ Orden: ${evidencia.ordenVisualizacion || 1}`);
                    // console.log(`   ✓ Descripción: ${evidencia.descripcion || evidencia.file.name}`);
                    // console.log(`   ✓ Tipo: ${evidencia.file.type}`);
                    // console.log(`   ✓ Tamaño: ${(evidencia.file.size / 1024 / 1024).toFixed(2)} MB`);

                    const uploadResult = await uploadEvidenciaToInfraccion(
                        idInfraccion,
                        evidencia.file,
                        evidencia.idCategoriaEvidencia,
                        evidencia.ordenVisualizacion || 1,
                        evidencia.descripcion || evidencia.file.name
                    );

                    if (uploadResult.success) {
                        console.log(`   ✅ SUBIDA EXITOSA`);
                        subidas++;
                    } else {
                        console.error(`   ❌ ERROR EN SUBIDA: ${uploadResult.message}`);
                        fallidas++;
                        erroresDetallados.push(`${evidencia.file.name}: ${uploadResult.message}`);
                    }
                } catch (error) {
                    console.error(`   ❌ EXCEPCIÓN: ${error}`);
                    if (error instanceof Error) {
                        erroresDetallados.push(`${evidencia.file.name}: ${error.message}`);
                    }
                    fallidas++;
                }
            }

            // console.log(`\n📊 =============== RESUMEN DE SUBIDA ===============`);
            // console.log(`✅ Subidas exitosas: ${subidas}`);
            // console.log(`❌ Fallos: ${fallidas}`);
            // console.log(`📝 Total procesado: ${subidas + fallidas}/${evidencias.length}`);

            // Notificar resultados
            if (subidas > 0) {
                console.log(`\n🔄 Recargando evidencias del servidor...`);
                toast.success(`${subidas} evidencia(s) subida(s) correctamente`);
                try {
                    const resultEvidencias = await getEvidenciasInfraccion(idInfraccion);
                    if (resultEvidencias.success && resultEvidencias.data) {
                        console.log(`✅ ${resultEvidencias.data.length} evidencia(s) cargadas del servidor`);
                        setEvidenciasSubidas(resultEvidencias.data);
                    }
                } catch (error) {
                    console.error("❌ Error al recargar evidencias:", error);
                }
            }

            if (fallidas > 0) {
                console.log(`\n⚠️ Mostrando errores al usuario...`);
                toast.error(`❌ Error al subir ${fallidas} archivo(s)`, {
                    description: `Se subieron ${subidas} de ${evidencias.length} evidencias. ${erroresDetallados.length > 0 ? `Errores: ${erroresDetallados.join("; ")}` : ""}`,
                });
            }

            // Limpiar evidencias locales después de subir exitosamente
            if (subidas > 0) {
                // console.log(`\n🧹 Limpiando evidencias locales...`);
                setEvidencias([]);
                console.log(`✅ Estado limpiado - Listo para nuevas evidencias`);
            }

            // console.log(`📸 =============== FIN DE SUBIDA ===============\n`);
        } catch (error) {
            // console.error(`❌ ERROR GENERAL EN SUBIDA:`, error);
            toast.error("Error al subir evidencias", {
                description: error instanceof Error ? error.message : "No se pudieron subir las evidencias.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    // =============== FUNCIÓN DE VALIDACIÓN POR SECCIONES ====================
    const validarFormularioPorSecciones = async () => {
        const valores = form.getValues();
        const seccionesFaltantes: string[] = [];
        let primeraSeccionFaltante: string | null = null;

        // Validar Sección: Formato (ÚNICA SECCIÓN REQUERIDA)
        if (!valores.folioBoleta?.trim() || !valores.tipoMulta || !valores.fechaHora?.trim() || !valores.idOficial || !valores.idPatrulla) {
            seccionesFaltantes.push("Formato");
            if (!primeraSeccionFaltante) primeraSeccionFaltante = "tipo";
            // Marcar errores específicos
            if (!valores.folioBoleta?.trim()) form.setError("folioBoleta", { message: "El folio de boleta es requerido" });
            if (!valores.tipoMulta) form.setError("idTipoInfraccion", { message: "Debe seleccionar un tipo de infracción" });
            if (!valores.fechaHora?.trim()) form.setError("fechaHora", { message: "La fecha y hora son requeridas" });
            if (!valores.idOficial) form.setError("idOficial", { message: "Debe seleccionar un oficial" });
            if (!valores.idPatrulla) form.setError("idPatrulla", { message: "Debe seleccionar una patrulla" });
        }

        // Validar Sección: Concepto (Condicional: solo si hay conceptos seleccionados)
        if (valores.conceptos && valores.conceptos.length > 0) {
            if (!valores.observacionesGenerales || valores.observacionesGenerales.trim().length === 0) {
                seccionesFaltantes.push("Concepto");
                if (!primeraSeccionFaltante) primeraSeccionFaltante = "concepto";
                form.setError("observacionesGenerales", { 
                    message: "La descripción de los hechos es requerida cuando hay conceptos seleccionados" 
                });
            }
        }

        // NOTA: Todas las demás secciones (Infractor, Vehículo, Ubicación) son OPCIONALES
        // No se validan aquí

        // Si hay secciones faltantes, cambiar a la primera sección con error
        if (primeraSeccionFaltante) {
            setActiveTab(primeraSeccionFaltante);
        }

        return seccionesFaltantes;
    };

    const onSubmit = async (data: InfraccionFormData) => {
        // console.log("🚀 ~ onSubmit ~ data:", data)
        // console.log("🚀 Empieza la subida de la infracción. idInfraccion actual:", idInfraccion);

        // Validar formulario por secciones
        const seccionesFaltantes = await validarFormularioPorSecciones();

        if (seccionesFaltantes.length > 0) {
            const seccionesTexto = seccionesFaltantes.join(", ");
            toast.error("Formulario incompleto", {
                description: `Por favor complete la${seccionesFaltantes.length > 1 ? 's' : ''} sección${seccionesFaltantes.length > 1 ? 'es' : ''}: ${seccionesTexto}`,
            });
            setIsSubmitting(false);
            setIsSaving(false);
            return;
        }

        setIsSubmitting(true);
        setIsSaving(true);

        try {
            // =============== GENERAR FECHA/HORA ====================
            const fechaHoraActual = data.fechaHora || new Date().toISOString();

            // Determinar si el tipo de infracción requiere vehículo
            const requiereVehiculo = data.tipoMulta === "VEICULAR" || data.tipoMulta === "VEI-NO-INF";

            // =============== CONSTRUCCIÓN DEL PAYLOAD ====================
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const payload: any = {
                fechaHora: fechaHoraActual,
                folioBoleta: data.folioBoleta,
                pruebaAlcoholemia: data.pruebaAlcoholemia,
                resultadoPruebaAlcoholemia: data.resultadoPruebaAlcoholemia || null,
                idTipoInfraccion: data.idTipoInfraccion ? Number(data.idTipoInfraccion) : null,
                // Solo incluir vehículo si el tipo de infracción lo requiere
                idVehiculoInfraccion: requiereVehiculo && data.vehiculoId ? Number(data.vehiculoId) : null,
                idDireccionInfraccion: data.idDireccionInfraccion ? Number(data.idDireccionInfraccion) : null,
                idOficial: data.idOficial ? Number(data.idOficial) : null,
                idPatrulla: data.idPatrulla ? Number(data.idPatrulla) : null,
                idEstado: data.idEstado,
                idCanalRegistro: data.idCanalRegistro,
                idUsuarioCreacion: data.idUsuarioCreacion ? Number(data.idUsuarioCreacion) : null,
                montoInfraccion: data.montoInfraccion || 0,
                observacionesGenerales: data.observacionesGenerales || null,
                observacionesInfraccion: data.observacionesInfraccion || null,
                montoConDescuento: data.montoConDescuento || null,
            };


            // ============ CAMPO CONDICIONAL: idContribuyente vs idInfractorNoRegistrado ============
            if (data.tipoInfractor === "contribuyente" && data.idContribuyente) {
                payload.idContribuyente = typeof data.idContribuyente === 'string'
                    ? Number(data.idContribuyente)
                    : data.idContribuyente;
            } else if (data.tipoInfractor === "noRegistrado" && data.idInfractorNoRegistrado) {
                payload.idInfractorNoRegistrado = typeof data.idInfractorNoRegistrado === 'string'
                    ? Number(data.idInfractorNoRegistrado)
                    : data.idInfractorNoRegistrado;
            }

            // ============ LIMPIAR CAMPOS VACÍOS DEL PAYLOAD ============
            // Remover campos que sean:
            // - undefined
            // - string vacío o solo espacios
            // NOTA: null es válido para campos opcionales, así que lo preservamos
            Object.keys(payload).forEach(key => {
                const value = payload[key];
                if (value === undefined || (typeof value === 'string' && value.trim() === "")) {
                    delete payload[key];
                }
            });

            let idInfraccionCreada = idInfraccion;
            const isNewInfraccion = !idInfraccion;

            // =============== PASO 1: POST o PATCH ====================
            if (isNewInfraccion) {
                // PRIMERA VEZ: POST
                // console.log("📤 POST: Enviando infracción nueva al backend...");
                // console.log("📋 Payload:", payload);
                // console.log("🚀 ~ onSubmit ~ payload:", payload)
                try {
                    const result = await postInfraccion(payload);
                    console.log("🚀 ~ onSubmit ~ result:", result)
                    idInfraccionCreada = result.data?.idInfraccion;

                    if (!idInfraccionCreada) {
                        throw new Error(result.message || "No se pudo obtener el ID de la infracción creada");
                    }

                    // console.log(`✅ Infracción creada con ID: ${idInfraccionCreada}`);

                    // Guardar el folio de la infracción creada
                    const folioCreado = result.data?.folio;
                    if (folioCreado) {
                        setFolioInfraccion(folioCreado);
                        // console.log(`📄 Folio de infracción: ${folioCreado}`);
                    }

                    setIdInfraccion(idInfraccionCreada);
                    setLastSavedData(data);
                    setLastSavedValues(data);
                    setHasChangesAfterSave(false);
                    setIsDirty(false);

                    toast.success("¡Infracción creada exitosamente!");
                } catch (error) {
                    // console.error("❌ Error al crear infracción:", error);
                    toast.error("Error al guardar", {
                        description: error instanceof Error ? error.message : "No se pudo registrar la infracción.",
                    });
                    throw error;
                }
            } else {
                // GUARDADOS POSTERIORES: PATCH
                // console.log(`📝 PATCH: Actualizando infracción ${idInfraccionCreada}...`);
                // console.log("📋 Payload:", JSON.stringify(payload, null, 2));

                try {
                    if (!idInfraccionCreada) {
                        throw new Error("No se encontró el ID de la infracción para actualizar");
                    }
                    // const patchResult =
                    const patchResult = await patchInfraccion(Number(idInfraccionCreada), payload);
                    // console.log("🚀 ~ onSubmit ~ patchResult:", patchResult)
                    // console.log(`✅ Infracción actualizada: ${idInfraccionCreada}`);
                    if (!patchResult) {
                        throw new Error(patchResult.message || "Error al actualizar la infracción");
                    }
                    setLastSavedData(data);
                    setLastSavedValues(data);
                    setHasChangesAfterSave(false);
                    setIsDirty(false);

                    toast.success("¡Cambios guardados!");
                } catch (error) {
                    // console.error("❌ Error al actualizar infracción:", error);
                    toast.error("Error al guardar", {
                        description: error instanceof Error ? error.message : "No se pudo actualizar la infracción.",
                    });
                    throw error;
                }
            }

            // =============== PASO 2: ENVÍO DE CONCEPTOS ====================
            // Los conceptos se envían siempre como un array completo
            // El backend se encargará de validar y gestionar duplicados
            const conceptosParaEnviar = data.conceptos || [];

            if (conceptosParaEnviar.length > 0 && idInfraccionCreada) {
                // console.log(`📋 Paso 2: Enviando ${conceptosParaEnviar.length} concepto(s) de adeudo...`);

                const umaValues = data.umaValues || {};
                const conceptosPayload: Array<{
                    idConcepto: number;
                    umaAplicada: number;
                    observaciones?: string;
                }> = [];

                for (const idConcepto of conceptosParaEnviar) {
                    const config = umaValues[idConcepto];
                    const conceptoAdeudo = conceptosAdeudo.find(c => c.idConcepto === Number(idConcepto));

                    if (!conceptoAdeudo) {
                        // console.warn(`⚠️ Concepto no encontrado: ${idConcepto}`);
                        console.warn(`⚠️ Concepto no encontrado`);
                        continue;
                    }

                    let umaAplicada = 0;
                    if (conceptoAdeudo.es_capturable) {
                        umaAplicada = config?.umaAplicada ?? (Number(conceptoAdeudo.umaMinimo) || 0);
                    } else {
                        const usaMinima = config?.usaMinima ?? true;
                        umaAplicada = usaMinima
                            ? (Number(conceptoAdeudo.umaMinimo) || 0)
                            : (Number(conceptoAdeudo.umaMaximo) || 0);
                    }

                    conceptosPayload.push({
                        idConcepto: Number(idConcepto),
                        umaAplicada: umaAplicada,
                        observaciones: data.observacionesGenerales || "",
                    });
                }

                if (conceptosPayload.length > 0) {
                    try {
                        // console.log(`📤 Enviando array de ${conceptosPayload.length} concepto(s):`, JSON.stringify(conceptosPayload, null, 2));
                        const conceptosResult = await createInfraccionConceptosSimplificado(
                            idInfraccionCreada,
                            conceptosPayload,
                            fechaHoraActual
                        );

                        if (!conceptosResult.success) {
                            throw new Error(conceptosResult.message || "Error al procesar conceptos");
                        }

                        // console.log(`✅ ${conceptosResult.message}`);
                        toast.success("Conceptos guardados correctamente");
                    } catch (error) {
                        // console.error(`❌ Error al guardar conceptos:`, error);
                        toast.error("Error al guardar conceptos", {
                            description: error instanceof Error ? error.message : "No se pudieron guardar los conceptos",
                        });
                    }
                } else {
                    console.warn(`⚠️ No hay conceptos válidos para enviar`);
                }
            }

            // =============== NOTA: EVIDENCIAS SE SUBEN INDEPENDIENTEMENTE ====================
            // La subida de evidencias se maneja en handleUploadEvidencias()
            // NO se procesan aquí para evitar bloquear el submit del formulario

            // =============== NO REDIRIGIR - MANTENER EN EL MISMO COMPONENTE ====================
            // Después de crear o actualizar, el usuario puede seguir editando la infracción
            // La infracción ahora tiene un ID y cualquier cambio será un PATCH

        } catch (error) {
            if (!(error instanceof Error && error.message.includes("POST") || error instanceof Error && error.message.includes("PATCH"))) {
                toast.error("Error inesperado", {
                    description: "Ocurrió un error al procesar la infracción.",
                });
            }
        } finally {
            setIsSubmitting(false);
            setIsSaving(false);
        }
    };


    // =============== LÓGICA DE HABILITACIÓN DE TABS ====================
    // Validaciones por sección (ahora seccionFormatoCompleta incluye oficial y patrulla)
    const seccionFormatoCompleta = form.watch("folioBoleta")?.trim() !== "" && !!tipoMulta && form.watch("fechaHora")?.trim() !== "" && !!idOficial && !!idPatrulla;
    // const seccionInfractorCompleta = (tipoInfractor === "contribuyente" ? !!idContribuyente : !!infractorNombre);
    // const seccionVehiculoCompleta = (tipoMulta === "VEICULAR" || tipoMulta === "VEI-NO-INF") ? !!vehiculoId : true;
    // const seccionUbicacionCompleta = !!ubicacionTexto && !!idDireccionInfraccion;

    // Determinar cuáles secciones VISIBLES son requeridas
    // Si una tab está oculta (hidden), no se debe requerir su completitud
    // const seccionesRequeridas = {
    //     formato: true, // Siempre requerida
    //     infractor: mostrarInfractor,
    //     vehiculo: mostrarVehiculo,
    // };

    // Verificar que todas las secciones VISIBLES estén completas
    // const todasSeccionesViablesCompletas =
    //     seccionFormatoCompleta &&
    //     (!seccionesRequeridas.infractor || seccionInfractorCompleta) &&
    //     (!seccionesRequeridas.vehiculo || seccionVehiculoCompleta);

    // Habilitación de tabs según el avance (sin tab de personal)
    const tabs = [
        {
            value: "tipo",
            label: "Formato",
            icon: FileText,
            disabled: false
        },
        {
            value: "infractor",
            label: "Infractor",
            icon: User,
            disabled: !seccionFormatoCompleta,
            hidden: !mostrarInfractor
        },
        {
            value: "vehiculo",
            label: "Vehículo",
            icon: Car,
            disabled: !seccionFormatoCompleta,
            hidden: !mostrarVehiculo
        },
        {
            value: "ubicacion",
            label: "Ubicación",
            icon: MapPin,
            disabled: !seccionFormatoCompleta
        },
        {
            value: "concepto",
            label: "Concepto",
            icon: ListChecks,
            disabled: !(seccionFormatoCompleta)
        },
        {
            value: "evidencias",
            label: "Evidencias",
            icon: ImageIcon,
            disabled: !(seccionFormatoCompleta),
            hidden: false
        }
    ].filter(tab => !tab.hidden);

    // =============== EVIDENCIAS STATE ====================
    const [evidencias, setEvidencias] = useState<EvidenciaLocal[]>(() => []);
    const [evidenciasSubidas, setEvidenciasSubidas] = useState<IEvidencia[]>([]);
    const [cargandoEvidencias, setCargandoEvidencias] = useState(false);
    // Estado para las categorías de evidencia (cargadas desde la page como SSR)
    const categoriasEvidenciaActuales = categoriasEvidencia;

    // =============== ESTADO PARA DETECTAR CAMBIOS DESPUÉS DE CREAR ====================
    const [lastSavedValues, setLastSavedValues] = useState<InfraccionFormData | null>(null);
    const [hasChangesAfterSave, setHasChangesAfterSave] = useState(false);

    // Detectar cambios en el formulario
    const watchedFormValues = form.watch();
    useEffect(() => {
        if (!lastSavedValues || !idInfraccion) {
            setHasChangesAfterSave(false);
            return;
        }

        const hasChanges = JSON.stringify(watchedFormValues) !== JSON.stringify(lastSavedValues);
        setHasChangesAfterSave(hasChanges);
    }, [watchedFormValues, idInfraccion, lastSavedValues]);

    // Mantener evidencias sincronizadas en el formulario (para persistencia entre tabs/components)
    useEffect(() => {
        try {
            // Guardar un placeholder en el form para indicar que hay evidencias adjuntas
            form.setValue("evidencias", evidencias.map((e) => ({
                id: e.id ?? null,
                name: e.file?.name ?? "",
                categoriaEvidencia: e.idCategoriaEvidencia,
                ordenVisualizacion: e.ordenVisualizacion,
                descripcion: e.descripcion,
            })));
            // Guardar marcador en sessionStorage (no almacenamos archivos reales)
            sessionStorage.setItem("infraccion_evidencias", JSON.stringify({
                count: evidencias.length,
                evidencias: evidencias.map(e => ({
                    nombre: e.file.name,
                    categoria: e.idCategoriaEvidencia,
                    orden: e.ordenVisualizacion,
                    descripcion: e.descripcion,
                }))
            }));
        } catch {
            // noop
        }
    }, [evidencias, form]);

    // =============== EFECTO PARA CARGAR EVIDENCIAS CUANDO EXISTE idInfraccion ====================
    useEffect(() => {
        if (!idInfraccion) {
            setEvidenciasSubidas([]);
            return;
        }

        const cargarEvidencias = async () => {
            setCargandoEvidencias(true);
            try {
                const result = await getEvidenciasInfraccion(idInfraccion);
                if (result.success && result.data) {
                    setEvidenciasSubidas(result.data);
                    // console.log(`📸 Evidencias cargadas: ${result.data.length} archivo(s)`);
                } else {
                    // console.log("📸 No hay evidencias o error al cargar");
                    setEvidenciasSubidas([]);
                }
            } catch {
                // console.error("❌ Error al cargar evidencias:", error);
                setEvidenciasSubidas([]);
            } finally {
                setCargandoEvidencias(false);
            }
        };

        cargarEvidencias();
    }, [idInfraccion]);


    // =============== HANDLER PARA CAMBIO DE TABS CON VALIDACIÓN ====================
    const handleTabChange = (newTab: string) => {
        // Encontrar el tab al que se intenta navegar
        const tabToNavigate = tabs.find(t => t.value === newTab);

        // Si el tab está deshabilitado, no permitir la navegación
        if (tabToNavigate?.disabled) {
            toast.error("Tab deshabilitado", {
                description: "Complete la sección anterior para continuar.",
            });
            return;
        }

        // Si está habilitado, permitir la navegación
        setActiveTab(newTab);
    };

    // =============== HANDLER PARA TERMINAR INFRACCIÓN (desde tab de evidencias) ====================
    const handleTerminarInfraccion = async () => {
        setIsSubmitting(true);
        try {
            // Si no existe infracción, crearla primero
            if (!idInfraccion) {
                // console.log("📤 No existe infracción. Creando antes de terminar...");

                // Validar el formulario manualmente
                const isValid = await form.trigger();
                // console.log("🚀 ~ handleTerminarInfraccion ~ isValid:", isValid)
                if (!isValid) {
                    // console.error("❌ Formulario no válido:", form.formState.errors);
                    toast.error("Formulario incompleto", {
                        description: "Por favor, complete todos los campos requeridos.",
                    });
                    setIsSubmitting(false);
                    return;
                }

                // Llamar a onSubmit para crear la infracción
                const formData = form.getValues() as InfraccionFormData;
                // console.log("📝 Ejecutando onSubmit para crear infracción...");
                await onSubmit(formData);

                // El onSubmit ya habrá guardado el folio en folioInfraccion
                // Esperamos a que se complete antes de mostrar el diálogo
                // Agregamos un pequeño delay para asegurar que el estado se actualiza
                setTimeout(() => {
                    console.log("✅ Infracción creada. Mostrando diálogo de retiro...");
                    setShowRetiroGarantiaDialog(true);
                }, 500);
            } else {
                // Si ya existe infracción, solo mostrar el diálogo
                console.log("✅ Infracción ya existe. Mostrando diálogo de retiro...");
                setShowRetiroGarantiaDialog(true);
            }
        } catch (error) {
            // console.error("❌ Error en handleTerminarInfraccion:", error);
            toast.error("Error al procesar", {
                description: error instanceof Error ? error.message : "Ocurrió un error inesperado",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6 mb-12">
            {/* =============== HEADER ====================  */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Nueva Infracción</h2>
                    <p className="text-muted-foreground">
                        Complete los datos para registrar una nueva infracción
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        onClick={handleCancel}
                        disabled={isSubmitting}
                    >
                        <X className="mr-2 h-5 w-5" />
                        Cancelar
                    </Button>
                    {/* ========== LÓGICA ESPECÍFICA PARA TAB EVIDENCIAS ========== */}
                    {activeTab === "evidencias" ? (
                        idInfraccion ? (
                            // Un solo botón: Guardar y Terminar
                            <Button
                                type="button"
                                size="lg"
                                variant={'save'}
                                disabled={isSubmitting}
                                onClick={async () => {
                                    const formData = form.getValues() as InfraccionFormData;
                                    await onSubmit(formData);
                                    // Solo terminar si no hubo errores de validación
                                    const seccionesFaltantes = await validarFormularioPorSecciones();
                                    if (seccionesFaltantes.length === 0) {
                                        await handleTerminarInfraccion();
                                    }
                                }}
                                className="min-w-[220px]"
                            >
                                <Save className="mr-2 h-5 w-5" />
                                {isSubmitting ? "Procesando..." : "Guardar y Terminar"}
                            </Button>
                        ) : (
                            // Mostrar solo Crear Infracción cuando aún no existe
                            <Button
                                type="button"
                                size="lg"
                                disabled={isSubmitting || !isFormComplete}
                                className="min-w-[200px]"
                                variant={"save"}
                                onClick={async (e) => {
                                    e.preventDefault();
                                    const formData = form.getValues() as InfraccionFormData;
                                    await onSubmit(formData);
                                }}
                            >
                                <Save className="mr-2 h-5 w-5" />
                                {isSubmitting ? "Creando..." : "Crear Infracción"}
                            </Button>
                        )
                    ) : (
                        /* ========== Comportamiento previo para otras tabs ========== */
                        idInfraccion ? (
                            <div className="relative inline-flex" ref={dropdownRef}>
                                <button
                                    onClick={async () => {
                                        const formData = form.getValues() as InfraccionFormData;
                                        await onSubmit(formData);
                                    }}
                                    disabled={isSubmitting || !hasChangesAfterSave}
                                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-700 disabled:cursor-not-allowed disabled:text-gray-300 text-white px-6 py-2.5 rounded-l-lg transition-colors flex items-center gap-2"
                                >
                                    <Save className="h-5 w-5" />
                                    {isSubmitting ? "Guardando..." : "Guardar"}
                                </button>

                                <div className="relative">
                                    <button
                                        onClick={() => !isSubmitting && setIsDropdownOpen(!isDropdownOpen)}
                                        disabled={isSubmitting || !idInfraccion}
                                        className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-2 py-2.5 rounded-r-lg border-l border-green-500 transition-colors h-full flex items-center"
                                    >
                                        <ChevronDown className="w-4 h-4" />
                                    </button>

                                    {isDropdownOpen && (
                                        <div className="absolute right-0 w-40 bg-white dark:bg-gray-800 rounded-lg shadow-lg border-2 border-green-500 dark:border-gray-700 z-10 mt-1">
                                            <Button
                                                onClick={async () => {
                                                    setIsDropdownOpen(false);
                                                    await handleTerminarInfraccion();
                                                }}
                                                disabled={isSubmitting}
                                                variant={'save'}
                                                className="w-full disabled:cursor-not-allowed"
                                            >
                                                Terminar
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <Button
                                type="button"
                                size="lg"
                                disabled={isSubmitting || !isFormComplete}
                                className="min-w-[200px]"
                                variant={"save"}
                                onClick={async (e) => {
                                    e.preventDefault();
                                    const formData = form.getValues() as InfraccionFormData;
                                    await onSubmit(formData);
                                }}
                            >
                                <Save className="mr-2 h-5 w-5" />
                                {isSubmitting ? "Creando..." : "Crear Infracción"}
                            </Button>
                        )
                    )}
                </div>
            </div>


            {/* =============== FORMULARIO ====================  */}
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <Card className="border-2">
                        <CardContent className="">
                            {/* =============== RESUMEN DE INFRACCIÓN ==================== */}
                            <ResumenInfraccion
                                form={form}
                                tiposInfraccion={tiposInfraccion}
                                conceptosAdeudo={conceptosAdeudo}
                                valorUmaVigente={valorUmaVigente}
                            />
                            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
                                {/* =============== TABS NAVEGACIÓN ==================== */}
                                <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6 mb-6 h-auto gap-1">
                                    {tabs.map((tab) => {
                                        const Icon = tab.icon;
                                        return (
                                            <TabsTrigger
                                                key={tab.value}
                                                value={tab.value}
                                                disabled={tab.disabled}
                                                className={`data-[state=active]:bg-accent data-[state=active]:text-accent-foreground flex flex-row gap-1 py-3 border-2 transition-all ${tab.disabled
                                                    ? "border-gray-300 bg-gray-100 text-gray-400 cursor-not-allowed opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-600"
                                                    : "border-gray-200 hover:bg-accent/50 hover:text-accent-foreground/80"
                                                    }`}
                                            >
                                                <Icon className="h-4 w-4" />
                                                <span className="text-xs">{tab.label}</span>
                                            </TabsTrigger>
                                        );
                                    })}
                                </TabsList>


                                {/* =============== TAB: TIPO DE INFRACCIÓN ==================== */}
                                <TabsContent value="tipo" className="space-y-4">
                                    <SeccionTipoInfraccion
                                        form={form}
                                        tiposInfraccion={tiposInfraccion}
                                    />
                                </TabsContent>

                                {/* =============== TAB: INFRACTOR ==================== */}
                                <TabsContent value="infractor" className="space-y-4">
                                    <SeccionInfractor form={form} />
                                </TabsContent>

                                {/* =============== TAB: VEHÍCULO ==================== */}
                                <TabsContent value="vehiculo" className="space-y-4">
                                    <SeccionVehiculo form={form} tipoInfractor={tipoInfractor} />
                                </TabsContent>

                                {/* =============== TAB: UBICACIÓN ==================== */}
                                <TabsContent value="ubicacion" className="space-y-4">
                                    <SeccionUbicacion form={form} />
                                </TabsContent>

                                {/* =============== TAB: CONCEPTO ==================== */}
                                <TabsContent value="concepto" className="space-y-4">
                                    <SeccionConcepto
                                        form={form}
                                        conceptosAdeudo={conceptosAdeudo}
                                        valorUmaVigente={valorUmaVigente}
                                    />
                                </TabsContent>

                                {/* =============== TAB: EVIDENCIAS ==================== */}
                                <TabsContent value="evidencias" className="space-y-6">

                                    {/* ========== EVIDENCIAS PENDIENTES DE SUBIR ========== */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.3, delay: 0.05 }}
                                    >
                                    <div>
                                        <h3 className="text-lg font-semibold mb-4">
                                            {idInfraccion ? "Agregar Más Evidencias" : "Nuevas Evidencias"}
                                        </h3>
                                        <EvidenciasUploader
                                            evidencias={evidencias}
                                            setEvidencias={setEvidencias}
                                            isUploadingEnabled={!!idInfraccion}
                                            categorias={categoriasEvidenciaActuales}
                                            onUpload={handleUploadEvidencias}
                                        />
                                    </div>
                                    </motion.div>

                                    {/* ========== EVIDENCIAS YA SUBIDAS ========== */}
                                    <AnimatePresence mode="wait">
                                    {idInfraccion && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.3, delay: 0.1 }}
                                        >
                                        <div>
                                            <h3 className="text-lg font-semibold mb-4">Evidencias Guardadas</h3>
                                            <EvidenciasListado
                                                evidencias={evidenciasSubidas}
                                                categorias={categoriasEvidenciaActuales}
                                                onEvidenciaEliminada={async (idEvidencia) => {
                                                    // Primero filtrar localmente para feedback inmediato
                                                    setEvidenciasSubidas(prev =>
                                                        prev.filter(e => e.idEvidencia !== Number(idEvidencia))
                                                    );

                                                    // Luego hacer fetch nuevamente para sincronizar con el servidor
                                                    setCargandoEvidencias(true);
                                                    try {
                                                        const result = await getEvidenciasInfraccion(idInfraccion);
                                                        if (result.success && result.data) {
                                                            setEvidenciasSubidas(result.data);
                                                        }
                                                    } catch (error) {
                                                        console.error("❌ Error al recargar evidencias:", error);
                                                    } finally {
                                                        setCargandoEvidencias(false);
                                                    }
                                                }}
                                                isLoading={cargandoEvidencias}
                                            />
                                        </div>
                                        </motion.div>
                                    )}
                                    </AnimatePresence>


                                </TabsContent>

                            </Tabs>
                        </CardContent>
                    </Card>

                </form>
            </Form>


            {/* =============== VERIFICACIÓN DE CAMPOS ====================  */}
            {/* <VerificacionCamposFormulario form={form} tipoMulta={tipoMulta} activeTab={activeTab} /> */}

            {/* =============== DIÁLOGO CANCELAR ==================== */}
            <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Cancelar registro?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Se perderá toda la información capturada. Esta acción no se puede deshacer.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Continuar editando</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmCancel}
                            className="bg-destructive hover:bg-destructive/90"
                        >
                            Sí, cancelar
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* =============== DIÁLOGO RETIRO/GARANTÍA ==================== */}
            <AlertDialog open={showRetiroGarantiaDialog} onOpenChange={setShowRetiroGarantiaDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Hubo retiro o garantía?</AlertDialogTitle>
                        <AlertDialogDescription>
                            ¿Desea registrar un retiro o garantía relacionado con esta infracción?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel
                            onClick={async () => {
                                setShowRetiroGarantiaDialog(false);
                                setIsSubmitting(true);
                                try {
                                    console.log(`✅ Terminando infracción sin retiro: ${idInfraccion}`);
                                    toast.success("¡Infracción completada exitosamente!");

                                    // Limpiar estado global
                                    resetInfraccion();

                                    // Redirigir a lista de infracciones
                                    router.push("/infracciones/captura");
                                } catch (error) {
                                    console.error("❌ Error al terminar:", error);
                                    toast.error("Error al terminar infracción");
                                } finally {
                                    setIsSubmitting(false);
                                }
                            }}
                        >
                            Terminar
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={async () => {
                                setShowRetiroGarantiaDialog(false);
                                setIsSubmitting(true);
                                try {
                                    if (!folioInfraccion) {
                                        throw new Error("No se obtuvó el folio de la infracción");
                                    }

                                    console.log(`✅ Redirigiendo a capturar retiro para infracción: ${folioInfraccion}`);
                                    toast.success("¡Infracción completada! Capturando retiro...");

                                    // Limpiar estado global
                                    resetInfraccion();

                                    // Redirigir a la ruta para capturar retiro con el folio de la infracción
                                    router.push(`/infracciones/retiros/nuevo/${folioInfraccion}`);
                                } catch (error) {
                                    console.error("❌ Error al redirigir:", error);
                                    toast.error("Error al redirigir");
                                } finally {
                                    setIsSubmitting(false);
                                }
                            }}
                            className="bg-primary hover:bg-primary/90"
                        >
                            Sí, registrar retiro
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

        </div>
    );
}
