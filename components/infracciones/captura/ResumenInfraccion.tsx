"use client";

import { UseFormReturn } from "react-hook-form";
import { useEffect } from "react";
import { ConceptoInfraccion } from "@/interfaces/vehicular/infraccionInterfaces";
import { IGetConceptoAdeudoResponse } from "@/interfaces/conceptosAdeudoInterfaces";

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

interface ResumenInfraccionProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    form: UseFormReturn<any>;
    tiposInfraccion: ConceptoInfraccion[] | TipoInfraccionBackend[]; // Los tipos/conceptos de infracción disponibles
    conceptosAdeudo?: IGetConceptoAdeudoResponse[]; // Catálogo de conceptos de adeudo
    valorUmaVigente?: number; // Valor vigente de la UMA
    umaValues?: Record<string, { umaAplicada: number; usaMinima?: boolean }>; // Configuración de UMA por concepto
}

export function ResumenInfraccion({
    form,
    conceptosAdeudo = [],
    valorUmaVigente = 108.57,
    umaValues = {},
}: ResumenInfraccionProps) {
    // Obtener valores del formulario
    const tipoInfractor = form.watch("tipoInfractor");
    const contribuyenteNombre = form.watch("contribuyenteNombre");
    const infractorNombre = form.watch("infractorNombre");
    const infractorApellidoPaterno = form.watch("infractorApellidoPaterno");
    
    // Datos del vehículo - Identificación
    const tipoIdentificacion = form.watch("tipoIdentificacion");
    const vehiculoPlacas = form.watch("vehiculoPlacas");
    const placaCapturada = form.watch("placaCapturada");
    const numeroPermiso = form.watch("numeroPermiso");
    const numeroEconomico = form.watch("numeroEconomico");
    const numeroPermisoProvisional = form.watch("numeroPermisoProvisional");
    const numeroPermisoProvisionalMenores = form.watch("numeroPermisoProvisionalMenores");
    const vin = form.watch("vin");
    
    // Datos del vehículo - Información adicional
    // const vehiculoMarca = form.watch("vehiculoMarca");
    // const marcaCapturada = form.watch("marcaCapturada");
    // const vehiculoModelo = form.watch("vehiculoModelo");
    // const modeloCapturado = form.watch("modeloCapturado");
    // const vehiculoAnio = form.watch("vehiculoAnio");
    // const anioCapturado = form.watch("anioCapturado");
    // const vehiculoColor = form.watch("vehiculoColor");
    // const colorCapturado = form.watch("colorCapturado");
    // const tipoVehiculoCapturado = form.watch("tipoVehiculoCapturado");
    
    const conceptosIds = form.watch("conceptos") || [];
    const umaValuesFromForm = form.watch("umaValues") || {};

    // Calcular el monto total basado en los conceptos de adeudo seleccionados
    const montoTotal = conceptosIds.reduce((sum: number, conceptoId: string) => {
        // Buscar el concepto en el catálogo
        const concepto = conceptosAdeudo.find(
            (c: IGetConceptoAdeudoResponse) => c.idConcepto === Number(conceptoId)
        );

        if (!concepto) return sum;

        // Obtener la configuración de UMA para este concepto
        const config = umaValuesFromForm[conceptoId] || umaValues[conceptoId];
        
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

        // Monto = UMA aplicada × Valor UMA vigente
        const montoDelConcepto = umaAplicada * valorUmaVigente;
        return sum + montoDelConcepto;
    }, 0);

    // Sincronizar el monto total al formulario
    useEffect(() => {
        const montoFinal = Number(montoTotal.toFixed(2));
        // console.log(`📊 ResumenInfraccion - Actualizando monto: ${montoFinal}`);
        // console.log(`   - Conceptos: ${conceptosIds.length}`);
        // console.log(`   - umaValuesFromForm:`, umaValuesFromForm);
        // console.log(`   - montoTotal calculado: ${montoTotal}`);
        form.setValue("montoInfraccion", montoFinal);
    }, [montoTotal, form]);

    // Forzar recálculo del monto cuando hay datos preexistentes (persistencia entre tabs)
    useEffect(() => {
        const savedConceptos = form.getValues("conceptos");
        const savedMonto = form.getValues("montoInfraccion");
        
        // Si hay conceptos pero el monto es 0, calcular el monto correcto
        if (Array.isArray(savedConceptos) && savedConceptos.length > 0 && savedMonto === 0) {
            console.log("🔄 ResumenInfraccion - Recalculando monto para datos preexistentes");
            // El useEffect anterior se disparará porque montoTotal cambió
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Determinar nombre del infractor
    const nombreInfractor = tipoInfractor === "contribuyente"
        ? (contribuyenteNombre || "—")
        : infractorNombre && infractorApellidoPaterno
            ? `${infractorNombre} ${infractorApellidoPaterno}`
            : "—";

    // Obtener la identificación del vehículo (placa, VIN, etc.)
    const getIdentificacionVehiculo = () => {
        const valor = (() => {
            switch (tipoIdentificacion) {
                case "placa":
                    return placaCapturada || vehiculoPlacas || "—";
                case "permiso":
                    return numeroPermiso || "—";
                case "economico":
                    return numeroEconomico || "—";
                case "permiso_provisional":
                    return numeroPermisoProvisional || "—";
                case "permiso_provisional_menores":
                    return numeroPermisoProvisionalMenores || "—";
                default:
                    return vehiculoPlacas || "—";
            }
        })();
        
        // Convertir a mayúsculas siempre
        return valor === "—" ? valor : valor.toUpperCase();
    };

    // Determinar etiqueta para el tipo de identificación
    const getLabelIdentificacion = () => {
        switch (tipoIdentificacion) {
            case "placa":
                return "Placas";
            case "permiso":
                return "Permiso";
            case "economico":
                return "Económico";
            case "permiso_provisional":
                return "Permiso Provisional";
            case "permiso_provisional_menores":
                return "Permiso Prov. Menores";
            default:
                return "Placas";
        }
    };

    // Validar si hay información de identificación del vehículo
    const tieneIdentificacionVehiculo = getIdentificacionVehiculo() !== "—";

    return (
        <div className="mb-2 ">
            <div className="grid grid-cols-4 gap-4 items-center">
                {/* Nombre - Solo mostrar si existe */}
                {nombreInfractor !== "—" && (
                    <div className="space-y-1">
                        <div className="text-xs text-muted-foreground font-medium">Nombre</div>
                        <div className="text-sm truncate" title={nombreInfractor}>
                            {nombreInfractor}
                        </div>
                    </div>
                )}

                {/* Identificación del Vehículo - Solo mostrar si existe */}
                {tieneIdentificacionVehiculo && (
                    <div className="space-y-1">
                        <div className="text-xs text-muted-foreground font-medium">{getLabelIdentificacion()}</div>
                        <div className="text-sm" title={getIdentificacionVehiculo()}>
                            {getIdentificacionVehiculo()}
                        </div>
                    </div>
                )}

                {/* VIN - Solo mostrar si existe */}
                {vin && (
                    <div className="space-y-1">
                        <div className="text-xs text-muted-foreground font-medium">VIN</div>
                        <div className="text-sm font-mono" title={vin}>
                            {vin}
                        </div>
                    </div>
                )}

                {/* Fecha */}
                <div className="space-y-1">
                    <div className="text-xs text-muted-foreground font-medium">Fecha</div>
                    <div className="text-sm">
                        {new Date().toLocaleDateString('es-MX', {
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit',
                        })}
                    </div>
                </div>

                {/* Monto total */}
                <div className="space-y-1">
                    <div className="text-xs text-muted-foreground font-medium">Monto total</div>
                    <div className="text-sm font-semibold">
                        ${montoTotal.toLocaleString('es-MX', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
