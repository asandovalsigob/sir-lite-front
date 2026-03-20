import { getCanalesRegistro } from "@/actions/canalesRegistroActions";
import { TiposClient } from "@/components/infracciones/canales-registro/TiposClient";

async function page() {

    const result = await getCanalesRegistro();

    if (result.error) {
        return (
            <div className="space-y-4">
                <h1 className="text-3xl font-bold">Canales de Registro</h1>
                <div className="text-sm text-destructive">{result.message}</div>
            </div>
        );
    }

    const canales = result.data || [];

    return (
        <div className="space-y-6">
            <TiposClient canales={canales} />
        </div>
    );
}

export default page;