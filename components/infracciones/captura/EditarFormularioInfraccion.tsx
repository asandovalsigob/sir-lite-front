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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Car,
    FileText,
    ImageIcon,
    ListChecks,
    MapPin,
    Save,
    User,
    X
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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
import { patchInfraccion } from "@/actions/infraccionesActions";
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

interface EditarFormularioInfraccionProps {
    idInfraccion: string;
    infraccionData: Record<string, unknown>; // Datos de la infracción obtenidos del servidor
    tiposInfraccion: TipoInfraccionBackend[] | ConceptoInfraccion[];
    conceptosAdeudo: IGetConceptoAdeudoResponse[];
    valorUmaVigente?: number;
    conceptosGuardados?: Array<{
        idInfraccion: string;
        idConcepto: string;
        umaAplicada: number;
        observaciones: string;
        fechaAplicacion: string;
        idUsuarioCreacion: string;
    }>;
    categoriasEvidencia?: IGetCategoriaEvidenciaResponse[]; // Categorías de evidencia cargadas desde la page
}

// =============== MAPEO DE DATOS DEL BACKEND ====================
// La respuesta del backend tiene la siguiente estructura:
// {
//   "fechaHora": "...",
//   "folioBoleta": "...",
//   ...campos directos...
//   "direcciones_infracciones": { calle, numeroExterior, colonia, etc... },
//   "oficiales": { nombre, numeroOficial, ... },
//   "contribuyentes": { nombre, apellidoPaterno, ... },
//   "infractores_no_registrados": { nombre, apellidoPaterno, ... },
//   "tipos_infraccion": { codigo, nombre, ... },
//   "vehiculos_infraccion": { placas, marca, modelo, color, ... }
// }
//
// Estos datos anidados se extraen y mapean a los campos del formulario
// para prellenar correctamente el componente de edición.

// =============== COMPONENTE PRINCIPAL ====================

export function EditarFormularioInfraccion({
    idInfraccion,
    infraccionData,
    tiposInfraccion,
    conceptosAdeudo,
    valorUmaVigente = 113.14,
    conceptosGuardados = [],
    categoriasEvidencia = [],
}: EditarFormularioInfraccionProps) {
    console.log("🚀 ~ EditarFormularioInfraccion ~ infraccionData:", infraccionData)
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("tipo");
    const [showCancelDialog, setShowCancelDialog] = useState(false);
    const [showRetiroGarantiaDialog, setShowRetiroGarantiaDialog] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [folioInfraccion] = useState<string | null>(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // =============== ESTADO GLOBAL DE INFRACCIÓN ====================
    const { setIsSaving } = useInfraccionState();

    // Log para debugging
    // console.log("🚀 EditarFormularioInfraccion recibió categoriasEvidencia:", categoriasEvidencia);

    // =============== MAPEO DE DATOS ANIDADOS ====================
    // Extraer datos de las relaciones anidadas del backend
    // NOTA: Si direcciones_infracciones no existe pero hay idDireccionInfraccion, 
    // significa que el backend no está incluyendo las relaciones
    const direccion = (infraccionData?.direcciones_infracciones as Record<string, unknown>) || {};
    const tieneIdDireccion = !!(infraccionData?.idDireccionInfraccion);
    const tieneDatosDireccion = Object.keys(direccion).length > 0;
    const oficialData = (infraccionData?.oficiales as Record<string, unknown>) || {};
    const contribuyente = (infraccionData?.contribuyentes as Record<string, unknown>) || {};
    const infractorNoReg = (infraccionData?.infractores_no_registrados as Record<string, unknown>) || {};
    const tipoInfraccionData = (infraccionData?.tipos_infraccion as Record<string, unknown>) || {};
    const vehiculoData = (infraccionData?.vehiculos_infraccion as Record<string, unknown>) || {};
    const vehiculoOficialData = (infraccionData?.vehiculos_oficiales as Record<string, unknown>) || {};
    const patrullaData = (infraccionData?.patrullas as Record<string, unknown>) || {};

    // Extraer tipo de multa desde tipoInfraccionData
    const tipoMultaValue = (tipoInfraccionData?.codigo as string) || undefined;

    // Extraer requiereVehiculo desde tipoInfraccionData
    const requiereVehiculoValue = (tipoInfraccionData?.requiereVehiculo as boolean) || undefined;

    // =============== MAPEO DE OBJETOS COMPLEJOS ====================
    // Oficial: extraer datos y crear objeto para el formulario
    const oficialObjeto = infraccionData?.idOficial && oficialData.nombre ? {
        idOficial: (infraccionData?.idOficial as string),
        numeroPlaca: (oficialData?.numeroOficial as string) || "",
        nombre: (oficialData?.nombre as string),
        apellidoPaterno: (oficialData?.apellidoPaterno as string),
        apellidoMaterno: (oficialData?.apellidoMaterno as string) || "",
        activo: (oficialData?.activo as boolean) || true,
    } : null;

    // Patrulla: extraer datos y crear objeto para el formulario
    const patrullaObjeto = infraccionData?.idPatrulla && (patrullaData.numeroPatrulla || patrullaData.numero || patrullaData.numeroEconomico) ? {
        idPatrulla: (infraccionData?.idPatrulla as string),
        numeroEconomico: (patrullaData?.numeroPatrulla as string) || (patrullaData?.numero as string) || (patrullaData?.numeroEconomico as string) || "",
        placas: (patrullaData?.placas as string) || "",
        marca: (patrullaData?.marca as string) || "",
        modelo: (patrullaData?.modelo as string) || "",
        anio: (patrullaData?.anio as number) || new Date().getFullYear(),
        activo: (patrullaData?.activo as boolean) || true,
    } : null;

    // Vehículo: extraer datos y crear objeto para el formulario
    // IMPORTANTE: Soportar 2 tipos de vehículos:
    // 1. Vehículo no registrado (vehiculos_infraccion) - usa placaCapturada, marcaCapturada, etc.
    // 2. Vehículo registrado (vehiculos_oficiales) - usa placas, marca, etc.

    // Determinar cuál tipo de vehículo está presente
    const tieneVehiculoInfraccion = !!(infraccionData?.idVehiculoInfraccion);
    const tieneVehiculoOficial = !!(infraccionData?.idVehiculoOficial);

    // Priorizar vehículo de infracción si ambos existen
    const vehiculoSource = tieneVehiculoInfraccion ? vehiculoData : vehiculoOficialData;
    const tipoVehiculo = tieneVehiculoInfraccion ? "noRegistrado" : tieneVehiculoOficial ? "registrado" : null;

    const vehiculoObjeto = (tieneVehiculoInfraccion || tieneVehiculoOficial) && (vehiculoSource.placas || vehiculoSource.placaCapturada) ? {
        idVehiculoInfraccion: tieneVehiculoInfraccion
            ? Number((vehiculoData?.idVehiculoInfraccion || infraccionData?.idVehiculoInfraccion))
            : undefined,
        idVehiculoOficial: tieneVehiculoOficial
            ? Number((vehiculoOficialData?.idVehiculoOficial || infraccionData?.idVehiculoOficial))
            : undefined,
        placas: (vehiculoSource?.placas as string) || (vehiculoSource?.placaCapturada as string) || "",
        marca: (vehiculoSource?.marca as string) || (vehiculoSource?.marcaCapturada as string) || "",
        submarca: (vehiculoSource?.submarca as string) || (vehiculoSource?.submarcaCapturada as string) || "",
        modelo: (vehiculoSource?.modelo as string) || (vehiculoSource?.modeloCapturado as string) || "",
        anio: (vehiculoSource?.anio as number) || (vehiculoSource?.anioCapturado as number) || new Date().getFullYear(),
        color: (vehiculoSource?.color as string) || (vehiculoSource?.colorCapturado as string) || "",
        tipoIdentificacion: (vehiculoSource?.tipoIdentificacion as string) || "placas",
        tipoVehiculo: tipoVehiculo,
        activo: (vehiculoSource?.activo as boolean) || true,
    } : null;

    // =============== FORM SETUP ====================
    const form = useForm({
        resolver: zodResolver(infraccionSchema),
        mode: "onBlur",
        defaultValues: {
            // Prellenar con datos existentes
            fechaHora: (infraccionData?.fechaHora as string) || new Date().toISOString(),
            folioBoleta: (infraccionData?.folioBoleta as string) || "",
            pruebaAlcoholemia: (infraccionData?.pruebaAlcoholemia as boolean) || false,
            resultadoPruebaAlcoholemia: (infraccionData?.resultadoPruebaAlcoholemia as string) || undefined,
            idContribuyente: (infraccionData?.idContribuyente as number | null) || undefined,
            idInfractorNoRegistrado: (infraccionData?.idInfractorNoRegistrado as number | null) || undefined,
            idTipoInfraccion: (infraccionData?.idTipoInfraccion as number | null) || undefined,
            idVehiculoInfraccion: (infraccionData?.idVehiculoInfraccion as number | null) || undefined,
            idDireccionInfraccion: (infraccionData?.idDireccionInfraccion as number | null) || undefined,
            idOficial: (infraccionData?.idOficial as number | null) || undefined,
            idPatrulla: (infraccionData?.idPatrulla as number | null) || undefined,
            idEstado: (infraccionData?.idEstado as number) || 1,
            idCanalRegistro: (infraccionData?.idCanalRegistro as number) || 2,
            montoInfraccion: parseFloat((infraccionData?.montoInfraccion as string) || "0") || 0,
            observacionesGenerales: (infraccionData?.observacionesGenerales as string) || undefined,
            observacionesInfraccion: (infraccionData?.observacionesInfraccion as string) || undefined,
            montoConDescuento: parseFloat((infraccionData?.montoConDescuento as string) || "0") || 0,
            idUsuarioCreacion: (infraccionData?.idUsuarioCreacion as number | null) || undefined,

            // Campos auxiliares
            tipoInfractor: (infraccionData?.idContribuyente ? "contribuyente" : "noRegistrado") as "contribuyente" | "noRegistrado",
            requiereVehiculo: requiereVehiculoValue,
            tipoMulta: tipoMultaValue,

            // Datos de display (extraídos de relaciones anidadas)
            contribuyenteNombre: (contribuyente?.nombre as string) || "",
            infractorNombre: (infractorNoReg?.nombre as string) || "",
            infractorApellidoPaterno: (infractorNoReg?.apellidoPaterno as string) || "",
            infractorApellidoMaterno: (infractorNoReg?.apellidoMaterno as string) || "",
            infractorCURP: (infractorNoReg?.curp as string) || "",
            infractorTelefono: (infractorNoReg?.telefono as string) || "",
            infractorCorreo: (infractorNoReg?.correo as string) || "",
            infractorFechaNacimiento: (infractorNoReg?.fechaNacimiento as string) || "",
            infractorGenero: (infractorNoReg?.genero as string) || "",
            infractorTipoIdentificacion: (infractorNoReg?.tipoIdentificacion as string) || "INE",
            infractorNumeroIdentificacion: (infractorNoReg?.numeroIdentificacion as string) || "",
            infractorObservaciones: (infractorNoReg?.observaciones as string) || "",
            ubicacionTexto: "", // Este campo se construye en la UI
            latitud: tieneDatosDireccion ? (direccion?.latitud as number) || undefined : undefined,
            longitud: tieneDatosDireccion ? (direccion?.longitud as number) || undefined : undefined,
            calle: tieneDatosDireccion ? (direccion?.calle as string) || "" : "",
            numeroExterior: tieneDatosDireccion ? (direccion?.numeroExterior as string) || "" : "",
            numeroInterior: tieneDatosDireccion ? (direccion?.numeroInterior as string) || "" : "",
            entreCalle1: tieneDatosDireccion ? (direccion?.entreCalle1 as string) || "" : "",
            entreCalle2: tieneDatosDireccion ? (direccion?.entreCalle2 as string) || "" : "",
            colonia: tieneDatosDireccion ? (direccion?.colonia as string) || "" : "",
            municipio: tieneDatosDireccion ? (direccion?.municipio as string) || "" : "",
            estado: tieneDatosDireccion ? (direccion?.estado as string) || "" : "",
            codigoPostal: tieneDatosDireccion ? (direccion?.codigoPostal as string) || "" : "",
            referencias: tieneDatosDireccion ? (direccion?.referencias as string) || "" : "",
            oficialNombre: (oficialData?.nombre as string) || "",
            oficialNumeroPlaca: (oficialData?.numeroOficial as string) || "",
            patrullaNumero: (patrullaData?.numeroPatrulla as string) || (patrullaData?.numero as string) || (patrullaData?.numeroEconomico as string) || "",
            tipoVehiculo: vehiculoObjeto ? (vehiculoObjeto?.tipoVehiculo === "registrado" ? "patron" : "noRegistrado") as "patron" | "noRegistrado" : "noRegistrado" as "patron" | "noRegistrado",
            vehiculoId: vehiculoObjeto ? (vehiculoObjeto?.idVehiculoInfraccion || vehiculoObjeto?.idVehiculoOficial) as number | undefined : undefined,
            vehiculoPlacas: vehiculoObjeto ? vehiculoObjeto.placas : "",
            vehiculoMarca: vehiculoObjeto ? vehiculoObjeto.marca : "",
            vehiculoSubmarca: vehiculoObjeto ? (vehiculoObjeto.submarca || "") : "",
            vehiculoModelo: vehiculoObjeto ? vehiculoObjeto.modelo : "",
            vehiculoAnio: vehiculoObjeto ? vehiculoObjeto.anio : undefined,
            vehiculoColor: vehiculoObjeto ? vehiculoObjeto.color : "",
            idMarcaNormalizada: (vehiculoData?.idMarcaNormalizada as number | null) || undefined,
            idColorNormalizado: (vehiculoData?.idColorNormalizado as number | null) || undefined,
            vehiculoObservaciones: (vehiculoData?.observaciones as string) || "",

            // Campos dinámicos de identificación según tipoIdentificacion
            tipoIdentificacion: (() => {
                const tipoId = vehiculoData?.tipoIdentificacion as string;
                const tiposValidos = ["placas", "sin_placas", "permiso_provisional", "permiso_menores_edad", "placas_americanas"];
                return tiposValidos.includes(tipoId) ? tipoId as "placas" | "sin_placas" | "permiso_provisional" | "permiso_menores_edad" | "placas_americanas" : "placas";
            })(),
            placaCapturada: (vehiculoData?.placaCapturada as string) || "",
            numeroPermiso: (vehiculoData?.numeroPermiso as string) || "",
            numeroEconomico: (vehiculoData?.numeroEconomico as string) || "",

            selectedPersona: infraccionData?.idContribuyente ? {
                id: (infraccionData?.idContribuyente as string),
                nombre: (contribuyente?.nombre as string) || "",
                apellidoPaterno: (contribuyente?.apellidoPaterno as string) || "",
                apellidoMaterno: (contribuyente?.apellidoMaterno as string) || "",
                razonSocial: (contribuyente?.razonSocial as string) || undefined,
                curp: (contribuyente?.curp as string) || "",
                rfc: (contribuyente?.rfc as string) || "",
                genero: (contribuyente?.genero as string) || "",
                tipoPersona: (contribuyente?.tipoPersona as "fisica" | "moral"),
                telefono: (contribuyente?.telefono as string) || "",
                correo: (contribuyente?.correo as string) || "",
                vehiculo: null, // Los vehículos se manejan por separado
            } : infraccionData?.idInfractorNoRegistrado ? {
                id: (infraccionData?.idInfractorNoRegistrado as string),
                nombre: (infractorNoReg?.nombre as string) || "",
                apellidoPaterno: (infractorNoReg?.apellidoPaterno as string) || "",
                apellidoMaterno: (infractorNoReg?.apellidoMaterno as string) || "",
                curp: (infractorNoReg?.curp as string) || "",
                telefono: (infractorNoReg?.telefono as string) || "",
                correo: (infractorNoReg?.correo as string) || "",
            } : undefined,
            selectedPersonaSource: infraccionData?.idContribuyente ? "contribuyente" : infraccionData?.idInfractorNoRegistrado ? "noRegistrado" : undefined,
            selectedVehicle: vehiculoObjeto ? {
                idVehiculoInfraccion: vehiculoObjeto.idVehiculoInfraccion,
                idVehiculoOficial: vehiculoObjeto.idVehiculoOficial,
                tipoIdentificacion: vehiculoObjeto.tipoIdentificacion,
                placaCapturada: vehiculoObjeto.placas,
                placas: vehiculoObjeto.placas,
                marcaCapturada: vehiculoObjeto.marca,
                marca: vehiculoObjeto.marca,
                submarcaCapturada: vehiculoObjeto.submarca || "",
                submarca: vehiculoObjeto.submarca || "",
                modeloCapturado: vehiculoObjeto.modelo,
                modelo: vehiculoObjeto.modelo,
                anioCapturado: vehiculoObjeto.anio,
                anio: vehiculoObjeto.anio,
                colorCapturado: vehiculoObjeto.color,
                color: vehiculoObjeto.color,
                tipoVehiculoCapturado: (vehiculoData?.tipoVehiculoCapturado as string) || (vehiculoData?.tipoVehiculo as string) || null,
                vin: (vehiculoData?.vin as string) || null,
                anioPermiso: (vehiculoData?.anioPermiso as number) || null,
                lugarExpedicion: (vehiculoData?.lugarExpedicion as string) || null,
                tipoServicio: (vehiculoData?.tipoServicio as string) || null,
                usoVehiculoCapturado: (vehiculoData?.usoVehiculoCapturado as string) || null,
                idMarcaNormalizada: (vehiculoData?.idMarcaNormalizada as number | null) || null,
                idColorNormalizado: (vehiculoData?.idColorNormalizado as number | null) || null,
                idEstadoExpedicion: (vehiculoData?.idEstadoExpedicion as number | null) || null,
                estadoNormalizacion: (vehiculoData?.estadoNormalizacion as string) || "pendiente",
                fechaRegistro: (vehiculoData?.fechaRegistro as string) || new Date().toISOString(),
                fechaUltimaActualizacion: (vehiculoData?.fechaUltimaActualizacion as string) || new Date().toISOString(),
                idUsuarioCreacion: (vehiculoData?.idUsuarioCreacion as number) || 0,
                observaciones: (vehiculoData?.observaciones as string) || null,
                infracciones: null,
                activo: vehiculoObjeto.activo,
            } : undefined,
            selectedVehicleSource: vehiculoObjeto ? ((vehiculoObjeto.tipoVehiculo === "registrado" ? "patron" : "noRegistrado") as "patron" | "noRegistrado") : undefined,
            selectedColonia: tieneDatosDireccion && (direccion?.colonia && direccion?.codigoPostal) ? {
                d_codigo: (direccion.codigoPostal as string),
                d_asenta: (direccion.colonia as string),
                D_mnpio: (direccion.municipio as string) || "",
                d_estado: (direccion.estado as string) || "",
                d_tipo_asenta: "Colonia", // Valor por defecto
            } : undefined,
            selectedDireccion: tieneIdDireccion && tieneDatosDireccion ? {
                idDireccionInfraccion: (infraccionData?.idDireccionInfraccion as string),
                calle: (direccion?.calle as string) || "",
                numeroExterior: (direccion?.numeroExterior as string) || "",
                numeroInterior: (direccion?.numeroInterior as string) || "",
                entreCalle1: (direccion?.entreCalle1 as string) || "",
                entreCalle2: (direccion?.entreCalle2 as string) || "",
                colonia: (direccion?.colonia as string) || "",
                municipio: (direccion?.municipio as string) || "",
                estado: (direccion?.estado as string) || "",
                codigoPostal: (direccion?.codigoPostal as string) || "",
                referencias: (direccion?.referencias as string) || "",
                latitud: (direccion?.latitud as number) || 0,
                longitud: (direccion?.longitud as number) || 0,
            } : undefined,
            oficial: oficialObjeto || undefined,
            patrulla: patrullaObjeto || undefined,
            conceptos: [],
            umaValues: {},
            tieneMalComportamiento: (infraccionData?.tieneMalComportamiento as boolean) || false,
            motivoMalComportamiento: (infraccionData?.motivoMalComportamiento as string) || "",
            evidencias: undefined,
            activeTab: "tipo",
        },
    });

    // tipoMulta para lógica de visibilidad y validaciones condicionales
    const tipoMulta = form.watch("tipoMulta");
    // Sincronizar activeTab dentro del formulario (para validaciones condicionales en schema)
    useEffect(() => {
        form.setValue("activeTab", activeTab, { shouldDirty: false });
    }, [activeTab, form]);

    // =============== EFECTO PARA CERRAR DROPDOWN AL HACER CLICK FUERA ====================
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };

        if (isDropdownOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isDropdownOpen]);

    // =============== EFECTO PARA INICIALIZAR VALORES COMPLEJOS ====================
    // Cuando el componente monta, establecer los objetos complejos (oficial, patrulla, etc.)
    // en el contexto del formulario para que estén disponibles en los buscadores
    const initializedRef = useRef(false);

    useEffect(() => {
        if (initializedRef.current) return;
        if (!infraccionData) return;

        // console.log("📋 Inicializando valores complejos desde data preexistente...");

        // Si hay oficial, establecerlo
        if (oficialObjeto) {
            // console.log("👤 Estableciendo oficial:", oficialObjeto);
            form.setValue("oficial", oficialObjeto, { shouldDirty: false });
        }

        // Si hay patrulla, establecerla
        if (patrullaObjeto) {
            // console.log("🚔 Estableciendo patrulla:", patrullaObjeto);
            form.setValue("patrulla", patrullaObjeto, { shouldDirty: false });
        }

        // Si hay vehículo, establecerlo
        if (vehiculoObjeto) {
            console.log("🚗 Estableciendo vehículo:", vehiculoObjeto);
            const vehiculoCompleto = form.getValues("selectedVehicle");
            console.log("🚗 Vehículo completo del form:", vehiculoCompleto);
            
            // Establecer el vehículo seleccionado
            if (vehiculoCompleto) {
                form.setValue("selectedVehicle", vehiculoCompleto, { shouldDirty: false });
            }
            
            // Establecer vehiculoId para validaciones
            const vehiculoId = vehiculoObjeto.idVehiculoInfraccion || vehiculoObjeto.idVehiculoOficial;
            console.log("🚗 Estableciendo vehiculoId:", vehiculoId);
            if (vehiculoId) {
                form.setValue("vehiculoId", vehiculoId, { shouldDirty: false });
                form.setValue("idVehiculoInfraccion", vehiculoId, { shouldDirty: false });
            }
            
            // Establecer tipo de vehículo
            const tipoVeh = vehiculoObjeto.tipoVehiculo === "registrado" ? "patron" : "noRegistrado";
            console.log("🚗 Estableciendo tipoVehiculo:", tipoVeh);
            form.setValue("tipoVehiculo", tipoVeh as "patron" | "noRegistrado", { shouldDirty: false });
            form.setValue("selectedVehicleSource", tipoVeh as "patron" | "noRegistrado", { shouldDirty: false });
        }

        // Establecer tipo de multa si existe
        if (tipoMultaValue) {
            // console.log("📝 Estableciendo tipo de multa:", tipoMultaValue);
            form.setValue("tipoMulta", tipoMultaValue, { shouldDirty: false });
            form.setValue("requiereVehiculo", requiereVehiculoValue, { shouldDirty: false });
        }

        // IMPORTANTE: Establecer objetos completos para que las secciones los reconozcan
        // Persona seleccionada (contribuyente o infractor no registrado)
        const personaSeleccionada = form.getValues("selectedPersona");
        if (personaSeleccionada) {
            // console.log("👤 Restaurando persona seleccionada:", personaSeleccionada);
            // Ya está establecida en defaultValues, solo loguear
        }

        // Vehículo seleccionado
        const vehiculoSeleccionado = form.getValues("selectedVehicle");
        if (vehiculoSeleccionado) {
            console.log("🚗 Vehículo ya cargado en form:", vehiculoSeleccionado);
        }

        // Dirección seleccionada
        const direccionSeleccionada = form.getValues("selectedDireccion");

        // Debug: verificar si hay ID de dirección pero no datos
        // if (tieneIdDireccion && !tieneDatosDireccion) {
        //     console.warn("⚠️ PROBLEMA: Hay idDireccionInfraccion pero no datos anidados");
        //     console.warn("📍 ID Dirección:", infraccionData?.idDireccionInfraccion);
        //     console.warn("📍 Datos direccion (vacío):", direccion);
        //     console.warn("📍 El backend debe incluir la relación 'direcciones_infracciones'");
        // }

        if (direccionSeleccionada) {
            // console.log("📍 Restaurando dirección seleccionada:", direccionSeleccionada);
            // Construir ubicacionTexto para validación del formulario
            const partes: string[] = [];
            if (direccionSeleccionada.calle) {
                let calleCompleta = direccionSeleccionada.calle;
                if (direccionSeleccionada.numeroExterior) {
                    calleCompleta += ` #${direccionSeleccionada.numeroExterior}`;
                }
                partes.push(calleCompleta);
            }
            if (direccionSeleccionada.numeroInterior) partes.push(`Int. ${direccionSeleccionada.numeroInterior}`);
            if (direccionSeleccionada.entreCalle1 || direccionSeleccionada.entreCalle2) {
                const e1 = direccionSeleccionada.entreCalle1 || "";
                const e2 = direccionSeleccionada.entreCalle2 || "";
                partes.push(`${e1}${e1 && e2 ? ' y ' : ''}${e2}`);
            }
            if (direccionSeleccionada.colonia) partes.push(direccionSeleccionada.colonia);
            if (direccionSeleccionada.municipio) partes.push(direccionSeleccionada.municipio);
            if (direccionSeleccionada.estado) partes.push(direccionSeleccionada.estado);

            const ubicacionTexto = partes.join(", ");
            if (ubicacionTexto.trim()) {
                form.setValue("ubicacionTexto", ubicacionTexto, { shouldDirty: false });
                console.log("📍 ubicacionTexto construido:", ubicacionTexto);
            }
        } else if (tieneIdDireccion && !tieneDatosDireccion) {
            // Mostrar mensaje indicativo de que hay una dirección pero sin datos
            form.setValue("ubicacionTexto", "⚠️ Dirección registrada - Datos no disponibles", { shouldDirty: false });
            // console.log("📍 Se detectó ID de dirección sin datos anidados");
            // Establecer el ID para que la sección lo reconozca
            form.setValue("idDireccionInfraccion", (infraccionData?.idDireccionInfraccion as number | null | undefined), { shouldDirty: false });
        }

        initializedRef.current = true;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);  // Ejecutar solo al montar el componente

    // =============== LÓGICA DE VISIBILIDAD Y PROGRESO DE TABS ====================
    const getTabsVisibilityByTipoMulta = (codigo: string | undefined) => {
        if (!codigo) return { mostrarInfractor: false, mostrarVehiculo: false };
        switch (codigo) {
            case "VEHICULAR": return { mostrarInfractor: true, mostrarVehiculo: true };
            case "VEI-NO-INF": return { mostrarInfractor: false, mostrarVehiculo: true };
            case "PEATONAL": return { mostrarInfractor: true, mostrarVehiculo: false };
            default: return { mostrarInfractor: true, mostrarVehiculo: true };
        }
    };
    const { mostrarInfractor: mostrarTabInfractor, mostrarVehiculo: mostrarTabVehiculo } = getTabsVisibilityByTipoMulta(tipoMulta);

    useEffect(() => {
        if (tipoMulta === "VEI-NO-INF") {
            form.setValue("tipoInfractor", "noRegistrado" as const, { shouldDirty: false });
            if (activeTab === "infractor") setActiveTab("vehiculo");
        }
    }, [tipoMulta, activeTab, form]);

    // Watchers para determinar avance
    const idOficial = form.watch("idOficial");
    const idPatrulla = form.watch("idPatrulla");

    // =============== LÓGICA DE HABILITACIÓN DE TABS ====================
    // Validaciones por sección (ahora seccionFormatoCompleta incluye oficial y patrulla)
    const seccionFormatoCompleta = form.watch("folioBoleta")?.trim() !== "" && !!tipoMulta && form.watch("fechaHora")?.trim() !== "" && !!idOficial && !!idPatrulla;
    const isFormComplete = seccionFormatoCompleta; // mínimo para actualizar

    // Habilitación de tabs según el avance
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
            hidden: !mostrarTabInfractor
        },
        {
            value: "vehiculo",
            label: "Vehículo",
            icon: Car,
            disabled: !seccionFormatoCompleta,
            hidden: !mostrarTabVehiculo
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
        },
        {
            value: "evidencias",
            label: "Evidencias",
            icon: ImageIcon,
            disabled: !(seccionFormatoCompleta),
            hidden: false
        }
    ].filter(tab => !tab.hidden);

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

    // =============== ESTADO PARA EVIDENCIAS ====================
    const [evidencias, setEvidencias] = useState<EvidenciaLocal[]>(() => []);
    const [evidenciasSubidas, setEvidenciasSubidas] = useState<IEvidencia[]>([]);
    const [cargandoEvidencias, setCargandoEvidencias] = useState(false);
    // Estado para las categorías de evidencia (cargadas desde la page como SSR)
    const categoriasEvidenciaActuales = categoriasEvidencia;

    // =============== ESTADO PARA CONCEPTOS GUARDADOS ====================
    // State para rastrear los conceptos cargados (aunque no se usa inmediatamente, puede ser útil para debugging)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [_, setConceptosGuardadosState] = useState<typeof conceptosGuardados>([]);

    // =============== ESTADO PARA DETECTAR CAMBIOS DESPUÉS DE ACTUALIZAR ====================
    const [lastSavedValues] = useState<InfraccionFormData | null>(null);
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
                }
            } catch (error) {
                console.error("❌ Error cargando evidencias:", error);
            } finally {
                setCargandoEvidencias(false);
            }
        };

        if (idInfraccion) {
            cargarEvidencias();
        }
    }, [idInfraccion]);

    // =============== CARGAR CONCEPTOS DESDE infraccion_conceptos ====================
    // Este efecto se ejecuta cuando el componente monta y mapea los conceptos
    // existentes desde la respuesta del servidor
    useEffect(() => {
        // Primero, intentar extraer conceptos desde infraccionData.infraccion_conceptos
        const infraccionConceptosData = (infraccionData?.infraccion_conceptos as Array<{
            idInfraccionConcepto: string;
            idConcepto: string;
            umaAplicada: string | number;
            observaciones: string;
            fechaAplicacion: string;
        }>) || [];

        if (infraccionConceptosData.length > 0) {
            // console.log(`📋 Conceptos encontrados en infraccion_conceptos: ${infraccionConceptosData.length}`);

            // Mapear IDs de conceptos
            const conceptoIds = infraccionConceptosData.map(c => c.idConcepto);

            // Construir objeto de UMA values
            const umaValuesMap: Record<string, { umaAplicada: number; usaMinima?: boolean }> = {};
            infraccionConceptosData.forEach(c => {
                umaValuesMap[c.idConcepto] = {
                    umaAplicada: Number(c.umaAplicada) || 0
                };
            });

            // console.log(`✅ Conceptos a establecer: ${JSON.stringify(conceptoIds)}`);
            // console.log(`✅ UMA values: ${JSON.stringify(umaValuesMap)}`);

            // Establecer en el formulario
            form.setValue("conceptos", conceptoIds, { shouldDirty: false });
            form.setValue("umaValues", umaValuesMap, { shouldDirty: false });

            // Actualizar el estado
            setConceptosGuardadosState(infraccionConceptosData as unknown as typeof conceptosGuardados);
        } else if (conceptosGuardados && conceptosGuardados.length > 0) {
            // Fallback: usar la prop conceptosGuardados si se pasa explícitamente
            // console.log(`📋 Usando conceptosGuardados de props: ${conceptosGuardados.length} concepto(s)`);
            const conceptoIds = conceptosGuardados.map(c => c.idConcepto);
            form.setValue("conceptos", conceptoIds, { shouldDirty: false });

            const umaValuesMap: Record<string, { umaAplicada: number }> = {};
            conceptosGuardados.forEach(c => {
                umaValuesMap[c.idConcepto] = { umaAplicada: c.umaAplicada };
            });
            form.setValue("umaValues", umaValuesMap, { shouldDirty: false });

            setConceptosGuardadosState(conceptosGuardados);
        } else {
            console.log("📋 No hay conceptos para cargar");
        }
    }, [infraccionData, conceptosGuardados, form]);

    // =============== HANDLERS ====================
    const handleCancel = () => {
        setShowCancelDialog(true);
    };

    const confirmCancel = () => {
        form.reset();
        router.push("/infracciones/captura");
    };

    // =============== HANDLER PARA SUBIR EVIDENCIAS (INDEPENDIENTE DEL FORMULARIO) ====================
    const handleUploadEvidencias = async () => {
        if (!idInfraccion) {
            toast.error("Error", {
                description: "No se puede subir evidencias sin una infracción guardada.",
            });
            return;
        }

        if (evidencias.length === 0) {
            toast.error("No hay evidencias", {
                description: "Por favor, agregue al menos una evidencia antes de subir.",
            });
            return;
        }

        setIsSubmitting(true);

        try {
            let exitosas = 0;
            let fallidas = 0;

            for (const evidencia of evidencias) {
                try {
                    const result = await uploadEvidenciaToInfraccion(
                        idInfraccion,
                        evidencia.file,
                        evidencia.idCategoriaEvidencia || 1,
                        evidencia.ordenVisualizacion,
                        evidencia.descripcion || ""
                    );

                    if (result.success) {
                        exitosas++;
                    } else {
                        fallidas++;
                        console.error(`❌ Error al subir ${evidencia.file.name}:`, result.message);
                    }
                } catch (error) {
                    fallidas++;
                    console.error(`❌ Error al procesar ${evidencia.file.name}:`, error);
                }
            }

            if (exitosas > 0) {
                toast.success("Evidencias subidas", {
                    description: `${exitosas} evidencia(s) subida(s) correctamente${fallidas > 0 ? `. ${fallidas} fallida(s)` : ""}.`,
                });

                // Recargar evidencias desde el servidor
                const result = await getEvidenciasInfraccion(idInfraccion);
                if (result.success && result.data) {
                    setEvidenciasSubidas(result.data);
                }

                // Limpiar evidencias locales
                setEvidencias([]);
            } else {
                toast.error("Error al subir evidencias", {
                    description: "No se pudo subir ninguna evidencia.",
                });
            }
        } catch (error) {
            console.error(`❌ ERROR GENERAL EN SUBIDA:`, error);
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

        // NOTA: Todas las demás secciones (Infractor, Vehículo, Ubicación, Concepto) son OPCIONALES
        // No se validan aquí

        // Si hay secciones faltantes, cambiar a la primera sección con error
        if (primeraSeccionFaltante) {
            setActiveTab(primeraSeccionFaltante);
        }

        return seccionesFaltantes;
    };

    // =============== HANDLER PARA TERMINAR INFRACCIÓN (desde tab de evidencias) ====================
    const handleTerminarInfraccion = async () => {
        setIsSubmitting(true);
        try {
            // Validar formulario por secciones
            const seccionesFaltantes = await validarFormularioPorSecciones();
            
            if (seccionesFaltantes.length > 0) {
                const seccionesTexto = seccionesFaltantes.join(", ");
                toast.error("Formulario incompleto", {
                    description: `Por favor complete la${seccionesFaltantes.length > 1 ? 's' : ''} sección${seccionesFaltantes.length > 1 ? 'es' : ''}: ${seccionesTexto}`,
                });
                setIsSubmitting(false);
                return;
            }

            // Si la infracción ya existe, solo mostrar el diálogo
            console.log("✅ Infracción ya existe. Mostrando diálogo de retiro...");
            setShowRetiroGarantiaDialog(true);
        } catch (error) {
            console.error("❌ Error en handleTerminarInfraccion:", error);
            toast.error("Error al procesar", {
                description: error instanceof Error ? error.message : "Ocurrió un error inesperado",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const onSubmit = async (data: InfraccionFormData) => {
        console.log("🚀 ~ onSubmit ~ data:", data)
        console.log("🚀 Actualizando infracción. idInfraccion:", idInfraccion);
        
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
            const fechaHoraActual = data.fechaHora || new Date().toISOString();

            // =============== CONSTRUCCIÓN DEL PAYLOAD PARA PATCH ====================
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const payload: any = {
                fechaHora: fechaHoraActual,
                folioBoleta: data.folioBoleta,
                pruebaAlcoholemia: data.pruebaAlcoholemia,
                resultadoPruebaAlcoholemia: data.resultadoPruebaAlcoholemia || null,
                idTipoInfraccion: data.idTipoInfraccion ? Number(data.idTipoInfraccion) : null,
                idVehiculoInfraccion: data.vehiculoId ? Number(data.vehiculoId) : null,
                idDireccionInfraccion: data.idDireccionInfraccion ? Number(data.idDireccionInfraccion) : null,
                idOficial: data.idOficial ? Number(data.idOficial) : null,
                idPatrulla: data.idPatrulla ? Number(data.idPatrulla) : null,
                idEstado: data.idEstado,
                idCanalRegistro: data.idCanalRegistro,
                montoInfraccion: data.montoInfraccion || 0,
                observacionesGenerales: data.observacionesGenerales || null,
                observacionesInfraccion: data.observacionesInfraccion || null,
                montoConDescuento: data.montoConDescuento || null,
            };

            // Campos condicionales para infractor
            if (data.tipoInfractor === "contribuyente" && data.idContribuyente) {
                payload.idContribuyente = typeof data.idContribuyente === 'string'
                    ? Number(data.idContribuyente)
                    : data.idContribuyente;
            } else if (data.tipoInfractor === "noRegistrado" && data.idInfractorNoRegistrado) {
                payload.idInfractorNoRegistrado = typeof data.idInfractorNoRegistrado === 'string'
                    ? Number(data.idInfractorNoRegistrado)
                    : data.idInfractorNoRegistrado;
            }

            // Limpiar campos vacíos (pero preservar null que es válido para opcionales)
            // Object.keys(payload).forEach(key => {
            //     const value = payload[key];
            //     if (value === undefined || (typeof value === 'string' && value.trim() === "")) {
            //         delete payload[key];
            //     }
            // });

            // =============== PATCH: Actualizar infracción ====================
            // console.log("📝 PATCH: Actualizando infracción...");
            // console.log("📋 Payload:", JSON.stringify(payload, null, 2));
            // const res =
            const res = await patchInfraccion(Number(idInfraccion), payload);
            if (!res.success) {
                throw new Error(res.message || "Error al actualizar la infracción");
            }
            // console.log("🚀 ~ onSubmit ~ res:", res)
            // console.log(`✅ Infracción actualizada: ${idInfraccion}`);
            toast.success("¡Cambios guardados exitosamente!");

            // =============== ENVÍO DE CONCEPTOS ====================
            // Los conceptos se envían siempre como un array completo
            // El backend se encargará de validar y gestionar duplicados
            const conceptosParaEnviar = data.conceptos || [];

            if (conceptosParaEnviar.length > 0) {
                // console.log(`📋 Enviando ${conceptosParaEnviar.length} concepto(s)...`);

                const umaValues = data.umaValues || {};
                const conceptosPayload: Array<{
                    idConcepto: number;
                    umaAplicada: number;
                    observaciones?: string;
                }> = [];

                for (const idConcepto of conceptosParaEnviar) {
                    const config = umaValues[idConcepto];
                    const conceptoAdeudo = conceptosAdeudo.find(c => String(c.idConcepto) === idConcepto);

                    if (!conceptoAdeudo) {
                        console.warn(`⚠️ Concepto no encontrado: ${idConcepto}`);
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
                        umaAplicada,
                        observaciones: data.observacionesGenerales || "",
                    });
                }

                if (conceptosPayload.length > 0) {
                    try {
                        console.log(`📤 Enviando array de ${conceptosPayload.length} concepto(s):`, JSON.stringify(conceptosPayload, null, 2));
                        const conceptosResult = await createInfraccionConceptosSimplificado(
                            idInfraccion,
                            conceptosPayload,
                            fechaHoraActual
                        );

                        if (!conceptosResult.success) {
                            throw new Error(conceptosResult.message || "Error al procesar conceptos");
                        }

                        console.log(`✅ ${conceptosResult.message}`);
                        toast.success("Conceptos guardados correctamente");
                    } catch (error) {
                        console.error(`❌ Error al guardar conceptos:`, error);
                        toast.error("Error al guardar conceptos", {
                            description: error instanceof Error ? error.message : "No se pudieron guardar los conceptos",
                        });
                    }
                }
            }

            // =============== SUBIDA DE EVIDENCIAS ====================
            if (evidencias.length > 0 && idInfraccion) {
                console.log(`\n📸 =============== INICIANDO SUBIDA DE EVIDENCIAS ===============`);
                console.log(`📊 Total de archivos: ${evidencias.length}`);
                console.log(`📌 Infracción ID: ${idInfraccion}`);

                try {
                    let subidas = 0;
                    let fallidas = 0;
                    const erroresDetallados: string[] = [];

                    // Subir cada evidencia individualmente
                    for (let i = 0; i < evidencias.length; i++) {
                        const evidencia = evidencias[i];
                        try {
                            console.log(`\n📤 [${i + 1}/${evidencias.length}] Procesando: ${evidencia.file.name}`);

                            // Validar categoría
                            if (!evidencia.idCategoriaEvidencia) {
                                console.warn(`   ⚠️ SIN CATEGORÍA SELECCIONADA`);
                                fallidas++;
                                erroresDetallados.push(`${evidencia.file.name}: Debe seleccionar una categoría de evidencia`);
                                continue;
                            }

                            console.log(`   ✓ Categoría: ${evidencia.idCategoriaEvidencia}`);
                            console.log(`   ✓ Orden: ${evidencia.ordenVisualizacion || 1}`);
                            console.log(`   ✓ Descripción: ${evidencia.descripcion || evidencia.file.name}`);
                            console.log(`   ✓ Tipo: ${evidencia.file.type}`);
                            console.log(`   ✓ Tamaño: ${(evidencia.file.size / 1024 / 1024).toFixed(2)} MB`);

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

                    console.log(`\n📊 =============== RESUMEN DE SUBIDA ===============`);
                    console.log(`✅ Subidas exitosas: ${subidas}`);
                    console.log(`❌ Fallos: ${fallidas}`);
                    console.log(`📝 Total procesado: ${subidas + fallidas}/${evidencias.length}`);

                    // Notificar resultados
                    if (subidas > 0) {
                        console.log(`\n🔄 Recargando evidencias del servidor...`);
                        toast.success(`${subidas} evidencia(s) subida(s) correctamente`);

                        // ✅ ACTUALIZAR LA LISTA DE EVIDENCIAS GUARDADAS DESPUÉS DE SUBIR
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
                        console.log(`\n🧹 Limpiando evidencias locales...`);
                        setEvidencias([]);
                        console.log(`✅ Estado limpiado - Listo para nuevas evidencias`);
                    }
                } catch (error) {
                    console.error(`❌ Error general en subida de evidencias:`, error);
                    toast.error("Error al subir evidencias", {
                        description: error instanceof Error ? error.message : "No se pudieron subir las evidencias.",
                    });
                }
            }

        } catch (error) {
            console.error("❌ Error al actualizar:", error);
            toast.error("Error al guardar", {
                description: error instanceof Error ? error.message : "No se pudo actualizar la infracción.",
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
                    <h2 className="text-3xl font-bold tracking-tight">Editar Infracción</h2>
                    <p className="text-muted-foreground">
                        {(infraccionData?.folio as string) && (
                            <>
                                <p> • Folio: <span className="font-semibold">{infraccionData.folio as string}</span></p>
                                <p>
                                    {(infraccionData?.folioBoleta as string) && (
                                        <> • Folio Boleta: <span className="font-semibold">{infraccionData.folioBoleta as string}</span></>
                                    )}
                                </p>
                            </>
                        )}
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
                    {activeTab === "evidencias" ? (
                        <>
                            {evidencias.length > 0 && (
                                <Button
                                    type="button"
                                    size="lg"
                                    variant="outline"
                                    onClick={handleUploadEvidencias}
                                    disabled={isSubmitting || evidencias.length === 0}
                                    className="min-w-[200px]"
                                >
                                    <Save className="mr-2 h-5 w-5" />
                                    {isSubmitting ? "Subiendo..." : `Subir Evidencias (${evidencias.length})`}
                                </Button>
                            )}
                            <Button
                                type="button"
                                size="lg"
                                onClick={handleTerminarInfraccion}
                                disabled={isSubmitting}
                                className="min-w-[200px]"
                            >
                                {isSubmitting ? "Procesando..." : "Terminar Infracción"}
                            </Button>
                        </>
                    ) : (
                        <Button
                            type="button"
                            size="lg"
                            disabled={isSubmitting || !isFormComplete}
                            className="min-w-[200px]"
                            variant="save"
                            onClick={async (e) => {
                                e.preventDefault();
                                await onSubmit(form.getValues() as InfraccionFormData);
                            }}
                        >
                            <Save className="mr-2 h-5 w-5" />
                            {isSubmitting ? "Actualizando..." : hasChangesAfterSave ? "Actualizar Cambios" : "Actualizar"}
                        </Button>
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

                            {/* =============== TABS ====================  */}
                            <Tabs
                                value={activeTab}
                                onValueChange={handleTabChange}
                                className="w-full"
                            >
                                <TabsList className="grid w-full gap-1 mb-6 h-auto" style={{ gridTemplateColumns: `repeat(${Math.min(tabs.length, 6)}, minmax(0, 1fr))` }}>
                                    {tabs.map((tab) => {
                                        const IconComponent = tab.icon;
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
                                                <IconComponent className="h-4 w-4" />
                                                <span className="text-xs">{tab.label}</span>
                                            </TabsTrigger>
                                        );
                                    })}
                                </TabsList>

                                {/* =============== CONTENIDO DE TABS ====================  */}
                                <TabsContent value="tipo" className="space-y-4">
                                    <SeccionTipoInfraccion
                                        form={form}
                                        tiposInfraccion={tiposInfraccion}
                                    />
                                </TabsContent>

                                {mostrarTabInfractor && (
                                    <TabsContent value="infractor" className="space-y-4">
                                        <SeccionInfractor
                                            form={form}
                                        />
                                    </TabsContent>
                                )}

                                {mostrarTabVehiculo && (
                                    <TabsContent value="vehiculo" className="space-y-4">
                                        <SeccionVehiculo
                                            form={form}
                                            tipoInfractor={form.watch("tipoInfractor")}
                                        />
                                    </TabsContent>
                                )}

                                <TabsContent value="ubicacion" className="space-y-4">
                                    <SeccionUbicacion form={form} />
                                </TabsContent>

                                <TabsContent value="concepto" className="space-y-4">
                                    <SeccionConcepto
                                        form={form}
                                        conceptosAdeudo={conceptosAdeudo}
                                        valorUmaVigente={valorUmaVigente}
                                    />
                                </TabsContent>

                                <TabsContent value="evidencias" className="space-y-6">
                                    {cargandoEvidencias ? (
                                        <div className="text-center py-8">
                                            <p className="text-gray-600">Cargando evidencias...</p>
                                        </div>
                                    ) : (
                                        <>

                                            {/* ========== NUEVAS EVIDENCIAS ========== */}
                                            <div>
                                                <h3 className="text-lg font-semibold mb-4">
                                                    {evidenciasSubidas.length > 0 ? "Agregar Más Evidencias" : "Nuevas Evidencias"}
                                                </h3>
                                                <EvidenciasUploader
                                                    evidencias={evidencias}
                                                    setEvidencias={setEvidencias}
                                                    categorias={categoriasEvidenciaActuales}
                                                    isEditing={true}
                                                />
                                            </div>

                                            {/* ========== EVIDENCIAS YA SUBIDAS ========== */}
                                            {evidenciasSubidas.length > 0 && (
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
                                                    />
                                                </div>
                                            )}

                                        </>
                                    )}
                                </TabsContent>
                            </Tabs>
                        </CardContent>
                    </Card>
                </form>
            </Form>

            {/* =============== DIÁLOGO DE CANCELACIÓN ====================  */}
            <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Cancelar edición</AlertDialogTitle>
                        <AlertDialogDescription>
                            ¿Deseas regresar al listado? Los cambios no guardados se perderán.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Continuar editando</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmCancel}>
                            Sí, regresar
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* =============== DIÁLOGO DE RETIRO DE GARANTÍA ==================== */}
            <AlertDialog open={showRetiroGarantiaDialog} onOpenChange={setShowRetiroGarantiaDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Infracción Finalizada</AlertDialogTitle>
                        <AlertDialogDescription>
                            La infracción se ha guardado correctamente.
                            {folioInfraccion && (
                                <p className="mt-2 font-semibold">
                                    Folio: {folioInfraccion}
                                </p>
                            )}
                            <p className="mt-4">¿Desea proceder con el retiro de garantía?</p>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => router.push("/infracciones/captura")}>No, volver al listado</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => {
                                if (idInfraccion) {
                                    router.push(`/infracciones/retiros/nuevo/${idInfraccion}`);
                                }
                            }}
                        >
                            Sí, continuar con retiro
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
