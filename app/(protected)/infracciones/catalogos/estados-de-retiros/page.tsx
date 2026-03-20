
import { getEstadosRetiro } from "@/actions/estadosRetiroActions";
import { EstadosRetiroClient } from "@/components/infracciones/estados-retiro/EstadosRetiroClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

async function page() {
    const result = await getEstadosRetiro();

    if (result.error) {
        return (
            <div className="space-y-4">
                <div>
                    <h1 className="text-3xl font-bold">Estados de Retiro</h1>
                </div>
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{result.message}</AlertDescription>
                </Alert>
            </div>
        );
    }

    const estados = result.data || [];

    return (
        <div className="space-y-6">
            <EstadosRetiroClient initialEstados={estados} />
        </div>
    );
}

export default page;