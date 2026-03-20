
import { getValoresUma } from "@/actions/valoresUmaActions";
import { ValoresUmaClient } from "@/components/ley-de-ingresos/valores-uma/ValoresUmaClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

async function page() {
  const result = await getValoresUma();

  if (result.error) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Valores UMA</h1>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{result.message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const valores = result.data || [];

  return (
    <div className="space-y-6">
      <ValoresUmaClient
        initialValores={valores}
      />
    </div>
  );
}

export default page;