"use client";

import { useState, useCallback } from "react";
import { Plus } from "lucide-react";
import { IGetObjetoRetiroResponse } from "@/interfaces/objetoRetiroInterfaces";
import { getObjetosRetiro } from "@/actions/objetoRetiroActions";
import { ObjetosRetiroDataTable } from "@/components/infracciones/objetos-retiro/ObjetosRetiroDataTable";
import { CreateObjetoRetiroModal } from "@/components/infracciones/objetos-retiro/CreateObjetoRetiroModal";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";

interface ObjetosRetiroClientProps {
  initialData: IGetObjetoRetiroResponse[];
}

/**
 * Componente cliente para la gestión de objetos de retiro
 * Maneja estado local y actualizaciones de datos
 * Usa useCallback para evitar renders infinitos
 */
export function ObjetosRetiroClient({ initialData }: ObjetosRetiroClientProps) {
  // Estado
  const [data, setData] = useState<IGetObjetoRetiroResponse[]>(initialData);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Refresca los datos desde el servidor
   * Memoizado con useCallback para evitar recreación innecesaria
   */
  const refreshData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getObjetosRetiro();
      if (!response.error && response.data) {
        setData(response.data);
      } else {
        console.error("📊 Error al refrescar datos:", response.message);
      }
    } catch (error) {
      console.error("❌ Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Handler para abrir modal de creación
   * useCallback previene que se recree en cada render
   */
  const handleOpenCreateModal = useCallback(() => {
    setIsCreateModalOpen(true);
  }, []);

  /**
   * Handler para cerrar modal de creación
   */
  const handleCloseCreateModal = useCallback((open: boolean) => {
    setIsCreateModalOpen(open);
  }, []);

  /**
   * Handler cuando la creación es exitosa
   * Cierra el modal y refresca datos
   */
  const handleCreateSuccess = useCallback(() => {
    handleCloseCreateModal(false);
    refreshData();
  }, [handleCloseCreateModal, refreshData]);

  return (
    <div className="relative w-full space-y-6">
      <PageHeader
        title="Objetos de Retiro"
        description="Administra los tipos de objetos que pueden ser retirados"
        icon="Package"
      >
        <Button 
          onClick={handleOpenCreateModal}
          className="gap-2"
          disabled={isLoading}
        >
          <Plus className="h-4 w-4" />
          Nuevo Objeto
        </Button>
      </PageHeader>

      <CreateObjetoRetiroModal 
        isOpen={isCreateModalOpen}
        onOpenChange={handleCloseCreateModal}
        onSuccess={handleCreateSuccess}
      />

      <ObjetosRetiroDataTable 
        data={data} 
        onDataChange={refreshData}
        isLoading={isLoading}
      />
    </div>
  );
}
