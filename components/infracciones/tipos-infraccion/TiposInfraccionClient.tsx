"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetTipoInfraccionResponse } from "@/interfaces/tiposInfraccionInterface";
import { getTiposInfraccion } from "@/actions/tiposInfraccionActions";
import { TiposInfraccionDataTable } from "@/components/infracciones/tipos-infraccion/TiposInfraccionDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateTipoInfraccionModal } from "@/components/infracciones/tipos-infraccion/CreateTipoInfraccionModal";
import { Button } from "@/components/ui/button";

interface TiposInfraccionClientProps {
    initialTiposInfraccion: IGetTipoInfraccionResponse[];
    totalItems: number;
    pageSize: number;
}

export function TiposInfraccionClient({ initialTiposInfraccion, totalItems, pageSize }: TiposInfraccionClientProps) {
    const [tiposInfraccion, setTiposInfraccion] = useState<IGetTipoInfraccionResponse[]>(initialTiposInfraccion);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(totalItems);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function fetchTiposInfraccion(page: number) {
        setIsLoading(true);
        try {
            const response = await getTiposInfraccion(page, pageSize);
            if (!response.error) {
                setTiposInfraccion(response.data || []);
                setTotal(response.total || 0);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("Error fetching tipos de infracción:", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshTiposInfraccion() {
        setCurrentPage(1);
        await fetchTiposInfraccion(1);
    }

    return (
        <div className="relative w-full space-y-6">
            <PageHeader
                title="Tipos de Infracción"
                description="Administra y consulta los tipos de infracciones registrados en el sistema"
                icon="AlertCircle"
            >
                <Button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nuevo Tipo
                </Button>
            </PageHeader>
            <CreateTipoInfraccionModal 
                isOpen={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={() => {
                    setIsCreateModalOpen(false);
                    refreshTiposInfraccion();
                }}
            />
            <TiposInfraccionDataTable 
                data={tiposInfraccion} 
                onDataChange={refreshTiposInfraccion}
                onPageChange={fetchTiposInfraccion}
                currentPage={currentPage}
                totalItems={total}
                pageSize={pageSize}
                isLoading={isLoading}
            />
        </div>
    );
}
