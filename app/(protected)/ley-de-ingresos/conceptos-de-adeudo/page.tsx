import { getArticulosLeyIngresos } from "@/actions/articulosLeyIngresosActions";
import { getConceptosAdeudo } from "@/actions/conceptosAdeudoActions";
import { getFundamentosLegales } from "@/actions/fundamentosLegalesActions";
import { getLeyesIngresos } from "@/actions/leyIngresosActions";
import { getTiposAdeudo } from "@/actions/tiposAdeudoActions";
import { ConceptosAdeudoClient } from "@/components/ley-de-ingresos/conceptos-adeudo/ConceptosAdeudoClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

const DEFAULT_PAGE_SIZE = 10;

async function page() {

  // Fetch all required data in parallel
  const [
    conceptosResult,
    tiposResult,
    leyesResult,
    articulosResult,
    fundamentosResult,
  ] = await Promise.all([
    getConceptosAdeudo(1, DEFAULT_PAGE_SIZE),
    getTiposAdeudo(1, 100),
    getLeyesIngresos(1, 100),
    getArticulosLeyIngresos(1, 100),
    getFundamentosLegales(1, 100),
  ]);

  if (conceptosResult.error) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Conceptos de Adeudo</h1>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{conceptosResult.message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const conceptos = conceptosResult.data || [];
  const total = conceptosResult.total || 0;
  const tipos = tiposResult.data || [];
  const leyes = leyesResult.data || [];
  const articulos = articulosResult.data || [];
  const fundamentos = fundamentosResult.data || [];

  return (
    <div className="space-y-6">
      <ConceptosAdeudoClient
        initialConceptos={conceptos}
        tiposAdeudo={tipos}
        leyes={leyes}
        articulos={articulos}
        fundamentos={fundamentos}
        totalItems={total}
        pageSize={DEFAULT_PAGE_SIZE}
      />
    </div>
  );
}

export default page;
