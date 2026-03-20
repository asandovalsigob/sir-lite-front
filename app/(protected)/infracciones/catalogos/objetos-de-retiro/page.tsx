import { getObjetosRetiro } from "@/actions/objetoRetiroActions";
import { ObjetosRetiroClient } from "@/components/infracciones/objetos-retiro/ObjetosRetiroClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

/**
 * Página de gestión de objetos de retiro
 * Server Component que fetcha datos iniciales
 */
async function page() {

  // Fetch de datos iniciales (solo en servidor)
  const result = await getObjetosRetiro();

  // Mostrar error si algo falla
  if (result.error) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Objetos de Retiro</h1>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{result.message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  // Normalizar datos
  const objetosRetiro = result.data || [];

  // Pasar datos al componente cliente
  return (
    <div className="space-y-6">
      <ObjetosRetiroClient initialData={objetosRetiro} />
    </div>
  );
}

export default page;