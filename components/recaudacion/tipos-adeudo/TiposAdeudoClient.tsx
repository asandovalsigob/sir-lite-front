"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetTipoAdeudoResponse } from "@/interfaces/tiposAdeudoInterfaces";
import { getTiposAdeudo } from "@/actions/tiposAdeudoActions";
import { TiposAdeudoDataTable } from "@/components/recaudacion/tipos-adeudo/TiposAdeudoDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateTipoAdeudoModal } from "@/components/recaudacion/tipos-adeudo/CreateTipoAdeudoModal";
import { Button } from "@/components/ui/button";

interface TiposAdeudoClientProps {
  initialTiposAdeudo: IGetTipoAdeudoResponse[];
  totalItems: number;
  pageSize: number;
}

export function TiposAdeudoClient({ initialTiposAdeudo, totalItems, pageSize }: TiposAdeudoClientProps) {
  const [tiposAdeudo, setTiposAdeudo] = useState<IGetTipoAdeudoResponse[]>(initialTiposAdeudo);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(totalItems);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function fetchTiposAdeudo(page: number) {
    setIsLoading(true);
    try {
      const response = await getTiposAdeudo(page, pageSize);
      if (!response.error) {
        setTiposAdeudo(response.data || []);
        setTotal(response.total || 0);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error("❌ Error fetching tipos de adeudo:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function refreshTiposAdeudo() {
    setCurrentPage(1);
    await fetchTiposAdeudo(1);
  }

  return (
    <div className="relative w-full space-y-6">
      <PageHeader
        title="Gestión de Tipos de Adeudo"
        description="Administra y consulta los tipos de adeudo registrados en el sistema"
        icon="DollarSign"
      >
        <Button 
          onClick={() => setIsCreateModalOpen(true)}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Nuevo Tipo de Adeudo
        </Button>
      </PageHeader>
      <CreateTipoAdeudoModal 
        isOpen={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onSuccess={() => {
          setIsCreateModalOpen(false);
          refreshTiposAdeudo();
        }}
      />
      <TiposAdeudoDataTable 
        data={tiposAdeudo} 
        onDataChange={refreshTiposAdeudo}
        onPageChange={fetchTiposAdeudo}
        currentPage={currentPage}
        totalItems={total}
        pageSize={pageSize}
        isLoading={isLoading}
      />
    </div>
  );
}
