
import { getLeyesIngresos } from "@/actions/leyIngresosActions";
import { LeyIngresosClient } from "@/components/ley-de-ingresos/ley-ingresos/LeyIngresosClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

const DEFAULT_PAGE_SIZE = 10;

async function page() {

  const result = await getLeyesIngresos(1, DEFAULT_PAGE_SIZE);

  if (result.error) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Leyes de Ingresos</h1>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{result.message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const leyesIngresos = result.data || [];
  const total = result.total || 0;

  return (
    <div className="space-y-6">
      <LeyIngresosClient
        initialLeyesIngresos={leyesIngresos}
        totalItems={total}
        pageSize={DEFAULT_PAGE_SIZE}
      />
    </div>
  );
}

export default page;