"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import BuscarInfraccionModal from "./BuscarInfraccionModal";
import { Infraccion } from "@/interfaces/infraccionInterfaces";

export default function BuscarInfraccionPage() {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(true);

  const handleSelectInfraccion = (infraccion: Infraccion) => {
    if (infraccion?.folio) {
      const idParam = infraccion.idInfraccion ? `?id=${infraccion.idInfraccion}` : "";
      router.push(`/infracciones/retiros/nuevo/${infraccion.folio}${idParam}`);
    }
  };

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <PageHeader
          title="Crear Nuevo Retiro"
          description="Selecciona una infracción para continuar con el registro del retiro"
          icon="Package"
        >
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Atrás
          </Button>
        </PageHeader>

        <div className="bg-white rounded-lg shadow p-12 text-center space-y-4">
          <Search className="h-16 w-16 mx-auto text-gray-300" />
          <h3 className="text-lg font-semibold text-gray-900">Buscando Infracción</h3>
          <p className="text-sm text-gray-600 max-w-md mx-auto">
            Se abrirá un modal para buscar y seleccionar la infracción asociada al retiro.
          </p>
        </div>
      </div>

      <BuscarInfraccionModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSelect={handleSelectInfraccion}
      />
    </div>
  );
}
