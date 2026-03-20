
import { getEstados } from "@/actions/estadosActions";
import { EstadosClient } from "@/components/administracion/estados/EstadosClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

const DEFAULT_PAGE_SIZE = 10;

async function page() {
    const result = await getEstados(1, DEFAULT_PAGE_SIZE);

    if (result.error) {
        return (
            <div className="space-y-4">
                <h1 className="text-3xl font-bold">Estados</h1>
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{result.message}</AlertDescription>
                </Alert>
            </div>
        );
    }

    const data = result.data || [];
    const total = result.total || 0;

    return (
        <div className="space-y-6">
            <EstadosClient 
                initialEstados={data}
                totalItems={total}
                pageSize={DEFAULT_PAGE_SIZE}
            />
        </div>
    );
}

export default page;