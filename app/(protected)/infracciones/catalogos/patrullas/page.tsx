import { getPatrullas } from "@/actions/patrullasActions";
import { PatrullasClient } from "@/components/infracciones/patrullas/PatrullasClient";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

const DEFAULT_PAGE_SIZE = 10;

async function page() {

  const result = await getPatrullas(1, DEFAULT_PAGE_SIZE);

  if (result.error) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Patrullas</h1>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{result.message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const patrullas = result.data || [];
  const total = result.total || 0;

  return (
    <div className="space-y-6">
      <PatrullasClient
        initialPatrullas={patrullas}
        totalItems={total}
        pageSize={DEFAULT_PAGE_SIZE}
      />
    </div>
  );
}

export default page;    