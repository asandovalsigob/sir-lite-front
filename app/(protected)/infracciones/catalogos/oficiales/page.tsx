
import { getOficiales } from "@/actions/oficialessActions";
import { OficialesClient } from "@/components/infracciones/oficiales/OficialesClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

const DEFAULT_PAGE_SIZE = 10;

async function page() {

    const result = await getOficiales(1, DEFAULT_PAGE_SIZE);

    if (result.error) {
        return (
            <div className="space-y-4">
                <div>
                    <h1 className="text-3xl font-bold">Oficiales</h1>
                    <p className="text-gray-600">Gestiona los oficiales de la policía</p>
                </div>
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{result.message}</AlertDescription>
                </Alert>
            </div>
        );
    }

    const oficiales = result.data || [];
    const total = result.total || 0;

    return (
        <div className="space-y-6">
            <OficialesClient
                initialOficiales={oficiales}
                totalItems={total}
                pageSize={DEFAULT_PAGE_SIZE}
            />
        </div>
    );
}

export default page;    