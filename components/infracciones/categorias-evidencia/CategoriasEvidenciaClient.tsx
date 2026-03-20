"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetCategoriaEvidenciaResponse } from "@/interfaces/categoriasEvidenciaInterfaces";
import { getCategoriasEvidencia } from "@/actions/categoriasEvidenciaActions";
import { CategoriasEvidenciaDataTable } from "@/components/infracciones/categorias-evidencia/CategoriasEvidenciaDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateCategoriaEvidenciaModal } from "@/components/infracciones/categorias-evidencia/CreateCategoriaEvidenciaModal";
import { Button } from "@/components/ui/button";

interface CategoriasEvidenciaClientProps {
  initialCategorias: IGetCategoriaEvidenciaResponse[];
}

export function CategoriasEvidenciaClient({
  initialCategorias,
}: CategoriasEvidenciaClientProps) {
  const [categorias, setCategorias] =
    useState<IGetCategoriaEvidenciaResponse[]>(initialCategorias);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function refreshCategorias() {
    setIsLoading(true);
    try {
      const response = await getCategoriasEvidencia();
      if (!response.error) {
        setCategorias(response.data || []);
      }
    } catch (error) {
      console.error("❌ Error fetching categorías:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="relative w-full space-y-6">
      <PageHeader
        title="Gestión de Categorías de Evidencia"
        description="Administra las categorías de evidencia fotográfica para las infracciones"
        icon="ImageIcon"
      >
        <Button
          onClick={() => setIsCreateModalOpen(true)}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Nueva Categoría
        </Button>
      </PageHeader>
      <CreateCategoriaEvidenciaModal
        isOpen={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onSuccess={() => {
          setIsCreateModalOpen(false);
          refreshCategorias();
        }}
      />
      <CategoriasEvidenciaDataTable
        data={categorias}
        onDataChange={refreshCategorias}
        isLoading={isLoading}
      />
    </div>
  );
}
