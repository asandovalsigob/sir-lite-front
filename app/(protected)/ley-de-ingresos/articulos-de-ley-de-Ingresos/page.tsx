import { getArticulosLeyIngresos } from "@/actions/articulosLeyIngresosActions";
import { getLeyesIngresos } from "@/actions/leyIngresosActions";
import { ArticulosLeyIngresosClient } from "@/components/ley-de-ingresos/articulos-ley-ingresos/ArticulosLeyIngresosClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

const DEFAULT_PAGE_SIZE = 10;

async function page() {

  const [articulosResult, leyesResult] = await Promise.all([
    getArticulosLeyIngresos(1, DEFAULT_PAGE_SIZE),
    getLeyesIngresos(1, 100) // Obtener todas las leyes para el select
  ]);

  if (articulosResult.error) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Artículos de Ley de Ingresos</h1>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{articulosResult.message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (leyesResult.error) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Artículos de Ley de Ingresos</h1>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>No se pudieron cargar las leyes de ingresos</AlertDescription>
        </Alert>
      </div>
    );
  }

  const articulos = articulosResult.data || [];
  const total = articulosResult.total || 0;
  const leyes = leyesResult.data || [];

  return (
    <div className="space-y-6">
      <ArticulosLeyIngresosClient
        initialArticulos={articulos}
        totalItems={total}
        pageSize={DEFAULT_PAGE_SIZE}
        leyesIngresos={leyes}
      />
    </div>
  );
}

export default page;
