
import { getClasificacionLicencias } from "@/actions/clasificacionLicenciaActions";
import { ClasificacionLicenciaClient } from "@/components/infracciones/tipos-licencias/ClasificacionLicenciaClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

const DEFAULT_PAGE_SIZE = 10;

async function page() {

  const result = await getClasificacionLicencias(1, DEFAULT_PAGE_SIZE);

  if (result.error) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Tipos de Licencias</h1>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{result.message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const clasificaciones = result.data || [];
  const total = result.total || 0;

  return (
    <div className="space-y-6">
      <ClasificacionLicenciaClient
        initialData={clasificaciones}
        totalItems={total}
        pageSize={DEFAULT_PAGE_SIZE}
      />
    </div>
  );
}

export default page;