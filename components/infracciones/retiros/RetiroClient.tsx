"use client";

import React, { useState, useCallback } from "react";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import { IGetRetiroResponse } from "@/interfaces/retirosInterfaces";
import { IGetYardaResponse } from "@/interfaces/yardas/yardasInterface";
import { IGetEstadoRetiroResponse } from "@/interfaces/estadosRetiroInterfaces";
import { getRetiros } from "@/actions/retirosActions";
import { RetiroDataTable } from "./RetiroDataTable";
import { Button } from "@/components/ui/button";
import BuscarInfraccionModal from "./BuscarInfraccionModal";
import { Infraccion } from "@/interfaces/infraccionInterfaces";
import { PageHeader } from "@/components/shared/PageHeader";

interface RetiroClientProps {
  initialRetiros: IGetRetiroResponse[];
  totalItems: number;
  pageSize: number;
  yardas: IGetYardaResponse[];
  estadosRetiro: IGetEstadoRetiroResponse[];
}

export function RetiroClient({ initialRetiros, totalItems, pageSize, yardas, estadosRetiro }: RetiroClientProps) {
  const router = useRouter();

  const [retiros, setRetiros] = useState<IGetRetiroResponse[]>(initialRetiros);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(totalItems);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  const fetchRetiros = useCallback(async (page: number) => {
    setIsLoading(true);
    try {
      const response = await getRetiros(page, pageSize);
      if (!response.error) {
        setRetiros(response.data || []);
        setTotal(response.total || 0);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error("Error fetching retiros:", error);
    } finally {
      setIsLoading(false);
    }
  }, [pageSize]);

  const refreshRetiros = useCallback(async () => {
    setCurrentPage(1);
    await fetchRetiros(1);
  }, [fetchRetiros]);

  const handleSelectInfraccion = useCallback((infraccion: Infraccion) => {
    const idParam = infraccion.idInfraccion ? `?id=${infraccion.idInfraccion}` : "";
    const url = `/infracciones/retiros/nuevo/${infraccion.folio}${idParam}`;
    router.push(url);
  }, [router]);

  const handleNewRetiro = useCallback(() => {
    setIsSearchModalOpen(true);
  }, []);

  const handleModalOpenChange = useCallback((open: boolean) => {
    setIsSearchModalOpen(open);
  }, []);

  const handlePageChange = useCallback(async (page: number) => {
    await fetchRetiros(page);
  }, [fetchRetiros]);

  return (
    <div className="relative w-full space-y-6">

      <PageHeader
        title="Detención de vehiculos/garantias"
        description="Administra y consulta la Detención de vehiculos/garantias"
        icon="AlertCircle"
      >
        <Button
          onClick={handleNewRetiro}
          className="gap-2 "
          hidden
        >
          <Plus className="h-4 w-4" />
          Nuevo
        </Button>
      </PageHeader>

      <BuscarInfraccionModal
        open={isSearchModalOpen}
        onOpenChange={handleModalOpenChange}
        onSelect={handleSelectInfraccion}
      />

      <RetiroDataTable
        data={retiros}
        onDataChange={refreshRetiros}
        onPageChange={handlePageChange}
        currentPage={currentPage}
        totalItems={total}
        pageSize={pageSize}
        isLoading={isLoading}
        yardas={yardas}
        estadosRetiro={estadosRetiro}
      />
    </div>
  );
}
