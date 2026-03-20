"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetCanalRegistroResponse } from "@/interfaces/canalesRegistroInterface";
import { getCanalesRegistro } from "@/actions/canalesRegistroActions";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateCanalModal } from "@/components/infracciones/canales-registro/CreateCanalModal";
import { CanalesDataTable } from "@/components/infracciones/canales-registro/CanalesDataTable";
import { Button } from "@/components/ui/button";

interface TiposClientProps {
  canales: IGetCanalRegistroResponse[];
}

export function TiposClient({ canales: initialCanales }: TiposClientProps) {
  const [canales, setCanales] = useState<IGetCanalRegistroResponse[]>(initialCanales);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  async function refreshCanales() {
    try {
      const res = await getCanalesRegistro();
      setCanales(res.data || []);
    } catch (error) {
      console.error("Error refreshing canales:", error);
    }
  }

  return (
    <div className="relative w-full space-y-6">
      <PageHeader
        title="Canales de Registro"
        description="Administra los canales desde donde se registran infracciones"
        icon="Shield"
      >
        <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Nuevo Canal
        </Button>
      </PageHeader>

      <CreateCanalModal
        isOpen={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSuccess={() => {
          setIsCreateOpen(false);
          refreshCanales();
        }}
      />

      <CanalesDataTable data={canales} onDataChange={refreshCanales} />
    </div>
  );
}

export default TiposClient;
