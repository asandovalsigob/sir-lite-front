import { ListaInfraccionesNueva } from "@/components/infracciones/captura/ListaInfraccionesNueva";
import { getInfracciones, InfraccionesResponse } from "@/actions/infraccionesActions";

interface PageProps {
    searchParams: Promise<{ page?: string; pageSize?: string }>;
}

async function page({ searchParams }: PageProps) {

    const params = await searchParams;
    const currentPage = Number(params.page) || 1;
    const pageSize = Number(params.pageSize) || 5;

    const data: InfraccionesResponse = await getInfracciones(currentPage, pageSize);
    // console.log("🚀 ~ page ~ data:", data)

    return (
        <div>
            <ListaInfraccionesNueva
                infracciones={data.infracciones}
                pagination={data.pagination}
            />
        </div>
    );
}

export default page;