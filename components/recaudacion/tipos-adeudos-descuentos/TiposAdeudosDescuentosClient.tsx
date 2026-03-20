"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetTipoAdeudoDescuentoResponse } from "@/interfaces/tipoAdeudoDescuentoInterfaces";
import { getTiposAdeudosDescuentos } from "@/actions/tipoAdeudoDescuentoActions";
import { TiposAdeudosDescuentosDataTable } from "./TiposAdeudosDescuentosDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateTipoAdeudoDescuentoModal } from "./CreateTipoAdeudoDescuentoModal";
import { Button } from "@/components/ui/button";

interface TiposAdeudosDescuentosClientProps {
  initialData: IGetTipoAdeudoDescuentoResponse[];
  totalItems: number;
  pageSize: number;
}

export function TiposAdeudosDescuentosClient({
  initialData,
  totalItems,
  pageSize,
}: TiposAdeudosDescuentosClientProps) {
  const [data, setData] = useState<IGetTipoAdeudoDescuentoResponse[]>(initialData);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(totalItems);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function fetchData(page: number) {
    setIsLoading(true);
    try {
      const response = await getTiposAdeudosDescuentos(page, pageSize);
      if (!response.error) {
        setData(response.data || []);
        setTotal(response.total || 0);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error("❌ Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function refreshData() {
    setCurrentPage(1);
    await fetchData(1);
  }

  return (
    <div className="relative w-full space-y-6">
      <PageHeader
        title="Gestión de Descuentos por Tipo de Adeudo"
        description="Administra la relación entre tipos de adeudos y descuentos automáticos"
        icon="Percent"
      >
        <Button
          onClick={() => setIsCreateModalOpen(true)}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Nueva Relación
        </Button>
      </PageHeader>

      <CreateTipoAdeudoDescuentoModal
        isOpen={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onSuccess={() => {
          setIsCreateModalOpen(false);
          refreshData();
        }}
      />

      <TiposAdeudosDescuentosDataTable
        data={data}
        onDataChange={refreshData}
        onPageChange={fetchData}
        currentPage={currentPage}
        totalItems={total}
        pageSize={pageSize}
        isLoading={isLoading}
      />
    </div>
  );
}
