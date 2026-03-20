"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetYardaResponse } from "@/interfaces/yardas/yardasInterface";
import { getYardas } from "@/actions/yardasActions";
import { YardasDataTable } from "@/components/infracciones/yardas/YardasDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateYardaModal } from "@/components/infracciones/yardas/CreateYardaModal";
import { Button } from "@/components/ui/button";

interface YardasClientProps {
  initialYardas: IGetYardaResponse[];
  totalItems: number;
  pageSize: number;
}

export function YardasClient({ initialYardas, totalItems, pageSize }: YardasClientProps) {
  const [yardas, setYardas] = useState<IGetYardaResponse[]>(initialYardas);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(totalItems);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function fetchYardas(page: number) {
    setIsLoading(true);
    try {
      const response = await getYardas(page, pageSize);
      if (!response.error) {
        setYardas(response.data || []);
        setTotal(response.total || 0);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error("❌ Error fetching corralones:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function refreshYardas() {
    setCurrentPage(1);
    await fetchYardas(1);
  }

  return (
    <div className="relative w-full space-y-6">
      <PageHeader
        title="Gestión de Corralones"
        description="Administra y consulta los corralones registrados en el sistema"
        icon="Warehouse"
      >
        <Button 
          onClick={() => setIsCreateModalOpen(true)}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Nuevo Corralón
        </Button>
      </PageHeader>
      <CreateYardaModal 
        isOpen={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onSuccess={() => {
          setIsCreateModalOpen(false);
          refreshYardas();
        }}
      />
      <YardasDataTable 
        data={yardas} 
        onDataChange={refreshYardas}
        onPageChange={fetchYardas}
        currentPage={currentPage}
        totalItems={total}
        pageSize={pageSize}
        isLoading={isLoading}
      />
    </div>
  );
}
