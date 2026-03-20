import { getTiposAdeudo } from "@/actions/tiposAdeudoActions";
import { TiposAdeudoClient } from "@/components/recaudacion/tipos-adeudo/TiposAdeudoClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

const DEFAULT_PAGE_SIZE = 10;
// app\(protected)\recaudación\catalogos\tipos-de-adeudos\page.tsx
async function page() {
  const result = await getTiposAdeudo(1, DEFAULT_PAGE_SIZE);

  if (result.error) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Tipos de Adeudo</h1>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{result.message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const tiposAdeudo = result.data || [];
  const total = result.total || 0;

  return (
    <div className="space-y-6">
      <TiposAdeudoClient
        initialTiposAdeudo={tiposAdeudo}
        totalItems={total}
        pageSize={DEFAULT_PAGE_SIZE}
      />
    </div>
  );
}

export default page;