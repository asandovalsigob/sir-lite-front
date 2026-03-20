import NuevoRetiroPage from "@/components/infracciones/retiros/NuevoRetiroPage";
import { getObjetosRetiro } from "@/actions/objetoRetiroActions";
import { getFundamentosLegales } from "@/actions/fundamentosLegalesActions";
import { getYardas } from "@/actions/yardasActions";
import { getEstadosRetiroActivos } from "@/actions/estadosRetiroActions";

interface PageProps {
    params: Promise<{
        infraccion: string;
    }>;
    searchParams?: Promise<{
        id?: string;
    }>;
}

export default async function Page({ params, searchParams }: PageProps) {
    const resolvedParams = await params;
    const resolvedSearchParams = await searchParams;

    const infraccionParam = Array.isArray(resolvedParams.infraccion)
        ? resolvedParams.infraccion[0]
        : resolvedParams.infraccion;

    const infraccionId = resolvedSearchParams?.id || "";

    // console.log("📄 Page recibió:", {
    //     infraccionParam,
    //     infraccionId,
    //     resolvedSearchParams
    // });

    // Obtener objetos de retiro activos
    const objetosResult = await getObjetosRetiro();
    const objetosRetiro = objetosResult.error ? [] : (objetosResult.data || []).filter(obj => obj.activo);

    // Obtener fundamentos legales activos
    const fundamentosResult = await getFundamentosLegales(1, 100);
    const fundamentosLegales = fundamentosResult.error ? [] : (fundamentosResult.data || []).filter(f => f.activo);

    // Obtener yardas activas
    const yardasResult = await getYardas(1, 100);
    const yardas = yardasResult.error ? [] : (yardasResult.data || []).filter(y => y.activo);

    // Obtener estados de retiro activos
    const estadosResult = await getEstadosRetiroActivos();
    const estadosRetiro = estadosResult.error ? [] : (estadosResult.data || []);
    return (
        <div>
            <NuevoRetiroPage
                infraccionFolio={infraccionParam}
                infraccionId={infraccionId}
                objetosRetiro={objetosRetiro}
                fundamentosLegales={fundamentosLegales}
                yardas={yardas}
                estadosRetiro={estadosRetiro}
            />
        </div>
    );
}