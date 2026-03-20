
import { getInfraccionById } from "@/actions/infraccionesActions";
import { getConceptosInfraccion } from "@/actions/infraccionesActions";
import { getInfraccionConceptosByInfraccionId } from "@/actions/infraccionConceptosActions";
import { getConceptosAdeudo } from "@/actions/conceptosAdeudoActions";
import { getValoresUma } from "@/actions/valoresUmaActions";
import { getCategoriasEvidencia } from "@/actions/categoriasEvidenciaActions";
import { getDireccionInfraccionById } from "@/actions/direccionesInfraccionesActions";
import { EditarFormularioInfraccion } from "@/components/infracciones/captura/EditarFormularioInfraccion";
import { InfraccionProvider } from "@/contexts/InfraccionContext";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

interface PageProps {
    params: Promise<{ idInfraccion: string }>;
}

async function page({ params }: PageProps) {
    const { idInfraccion } = await params;

    try {
        // =============== OBTENER DATOS DE LA INFRACCIÓN ====================
        const infraccionData = await getInfraccionById(parseInt(idInfraccion));

        if (!infraccionData) {
            return (
                <div className="space-y-4">
                    <h1 className="text-3xl font-bold">Editar Infracción</h1>
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>
                            No se encontró la infracción con ID: {idInfraccion}
                        </AlertDescription>
                    </Alert>
                </div>
            );
        }
        // console.log("🚀 ~ page ~ infraccionData:", infraccionData)

        // =============== VERIFICAR Y CARGAR DIRECCIÓN POR SEPARADO ====================
        // Si hay idDireccionInfraccion pero no datos anidados, cargar por separado
        const tieneIdDireccion = !!(infraccionData?.idDireccionInfraccion);
        const tieneDatosDireccion = !!(infraccionData?.direcciones_infracciones && Object.keys(infraccionData.direcciones_infracciones).length > 0);

        if (tieneIdDireccion && !tieneDatosDireccion) {
            // console.log("📍 Cargando datos de dirección por separado...");
            try {
                const direccionResponse = await getDireccionInfraccionById(infraccionData.idDireccionInfraccion as string);
                if (direccionResponse.success && direccionResponse.data) {
                    // Agregar los datos de dirección a la infracción
                    infraccionData.direcciones_infracciones = direccionResponse.data;
                    console.log("✅ Datos de dirección cargados exitosamente");
                }
            } catch (error) {
                console.error("❌ Error al cargar datos de dirección:", error);
                // No es un error fatal, continuar sin los datos de dirección
            }
        }

        // =============== OBTENER CATÁLOGOS ====================
        const [conceptosResponse, conceptosAdeudoResponse, valoresUmaResponse, infraccionConceptosResponse, categoriasEvidenciaResponse] = await Promise.all([
            getConceptosInfraccion(),
            getConceptosAdeudo(),
            getValoresUma(),
            getInfraccionConceptosByInfraccionId(idInfraccion),
            getCategoriasEvidencia(),
        ]);

        const tiposInfraccion = conceptosResponse?.data || [];
        const conceptosAdeudo = conceptosAdeudoResponse?.data || [];
        const valorUmaVigente = valoresUmaResponse?.data?.[0]?.valorDiario || 113.14;
        const conceptosGuardados = infraccionConceptosResponse?.data || [];
        const categoriasEvidencia = categoriasEvidenciaResponse?.data || [];

        return (
            <InfraccionProvider>
                <EditarFormularioInfraccion
                    idInfraccion={idInfraccion}
                    infraccionData={infraccionData}
                    tiposInfraccion={tiposInfraccion}
                    conceptosAdeudo={conceptosAdeudo}
                    valorUmaVigente={valorUmaVigente}
                    conceptosGuardados={conceptosGuardados}
                    categoriasEvidencia={categoriasEvidencia}
                />
            </InfraccionProvider>
        );
    } catch (error) {
        console.error("❌ Error cargando infracción:", error);
        return (
            <div className="space-y-4">
                <h1 className="text-3xl font-bold">Editar Infracción</h1>
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>
                        {error instanceof Error ? error.message : "Error al cargar la infracción"}
                    </AlertDescription>
                </Alert>
            </div>
        );
    }
}

export default page;
