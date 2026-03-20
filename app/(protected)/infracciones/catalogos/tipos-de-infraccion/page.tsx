
import { getTiposInfraccion } from "@/actions/tiposInfraccionActions";
import { TiposInfraccionClient } from "@/components/infracciones/tipos-infraccion/TiposInfraccionClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

const DEFAULT_PAGE_SIZE = 10;

async function page() {

  const result = await getTiposInfraccion(1, DEFAULT_PAGE_SIZE);

  if (result.error) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Tipos de Infracción</h1>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{result.message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const tiposInfraccion = result.data || [];
  const total = result.total || 0;

  return (
    <div className="space-y-6">
      <TiposInfraccionClient
        initialTiposInfraccion={tiposInfraccion}
        totalItems={total}
        pageSize={DEFAULT_PAGE_SIZE}
      />
    </div>
  );
}

export default page;