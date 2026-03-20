"use client";

import { useState } from "react";
import { PlusCircle } from "lucide-react";

import { getEstadosRetiro } from "@/actions/estadosRetiroActions";
import { IGetEstadoRetiroResponse } from "@/interfaces/estadosRetiroInterfaces";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { CreateEstadoRetiroModal } from "@/components/infracciones/estados-retiro/CreateEstadoRetiroModal";
import { EstadosRetiroDataTable } from "@/components/infracciones/estados-retiro/EstadosRetiroDataTable";

interface EstadosRetiroClientProps {
  initialEstados: IGetEstadoRetiroResponse[];
}

export function EstadosRetiroClient({ initialEstados }: EstadosRetiroClientProps) {
  const [estados, setEstados] = useState<IGetEstadoRetiroResponse[]>(initialEstados);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function refreshEstados() {
    setIsLoading(true);
    try {
      const response = await getEstadosRetiro();
      if (!response.error) {
        setEstados(response.data || []);
      }
    } catch (error) {
      console.error("Error al refrescar estados de retiro", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="relative w-full space-y-6">
      <PageHeader
        title="Estados de Retiro"
        description="Gestiona los estados de retiro disponibles"
        icon="Settings"
      >
        <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
          <PlusCircle className="h-4 w-4" />
          Nuevo Estado de Retiro
        </Button>
      </PageHeader>

      <CreateEstadoRetiroModal
        isOpen={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSuccess={() => {
          setIsCreateOpen(false);
          refreshEstados();
        }}
      />

      <EstadosRetiroDataTable
        data={estados}
        onDataChange={refreshEstados}
        isLoading={isLoading}
      />
    </div>
  );
}
