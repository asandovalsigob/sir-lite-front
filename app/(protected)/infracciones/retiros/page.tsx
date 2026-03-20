import { getRetiros } from "@/actions/retirosActions";
import { RetiroClient } from "@/components/infracciones/retiros/RetiroClient";
import { getYardas } from "@/actions/yardasActions";
import { getEstadosRetiroActivos } from "@/actions/estadosRetiroActions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

const DEFAULT_PAGE_SIZE = 25;

async function page() {

  const result = await getRetiros(1, DEFAULT_PAGE_SIZE);
  
  // Obtener yardas activas
  const yardasResult = await getYardas(1, 100);
  const yardas = yardasResult.error ? [] : (yardasResult.data || []).filter(y => y.activo);
  
  // Obtener estados de retiro activos
  const estadosResult = await getEstadosRetiroActivos();
  const estadosRetiro = estadosResult.error ? [] : (estadosResult.data || []);

  if (result.error) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Detención de vehiculos/garantias</h1>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{result.message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <RetiroClient
        initialRetiros={result.data || []}
        totalItems={result.total || 0}
        pageSize={DEFAULT_PAGE_SIZE}
        yardas={yardas}
        estadosRetiro={estadosRetiro}
      />
    </div>
  );
}

export default page;