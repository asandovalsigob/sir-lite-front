import { getCategoriasEvidencia } from "@/actions/categoriasEvidenciaActions";
import { CategoriasEvidenciaClient } from "@/components/infracciones/categorias-evidencia/CategoriasEvidenciaClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

async function page() {
  const result = await getCategoriasEvidencia();

  if (result.error) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Categorías de Evidencia</h1>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{result.message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const categorias = result.data || [];

  return (
    <div className="space-y-6">
      <CategoriasEvidenciaClient initialCategorias={categorias} />
    </div>
  );
}

export default page;
