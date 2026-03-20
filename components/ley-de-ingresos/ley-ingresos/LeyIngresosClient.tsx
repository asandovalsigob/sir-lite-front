"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetLeyIngresosResponse } from "@/interfaces/leyIngresosInterfaces";
import { getLeyesIngresos } from "@/actions/leyIngresosActions";
import { LeyIngresosDataTable } from "@/components/ley-de-ingresos/ley-ingresos/LeyIngresosDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateLeyIngresosModal } from "@/components/ley-de-ingresos/ley-ingresos/CreateLeyIngresosModal";
import { Button } from "@/components/ui/button";

interface LeyIngresosClientProps {
    initialLeyesIngresos: IGetLeyIngresosResponse[];
    totalItems: number;
    pageSize: number;
}

export function LeyIngresosClient({ initialLeyesIngresos, totalItems, pageSize }: LeyIngresosClientProps) {
    const [leyesIngresos, setLeyesIngresos] = useState<IGetLeyIngresosResponse[]>(initialLeyesIngresos);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(totalItems);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function fetchLeyesIngresos(page: number) {
        setIsLoading(true);
        try {
            const response = await getLeyesIngresos(page, pageSize);
            if (!response.error) {
                setLeyesIngresos(response.data || []);
                setTotal(response.total || 0);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("Error fetching leyes de ingresos:", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshLeyesIngresos() {
        setCurrentPage(1);
        await fetchLeyesIngresos(1);
    }

    return (
        <div className="relative w-full space-y-6">
            <PageHeader
                title="Gestión de Leyes de Ingresos"
                description="Administra y consulta las leyes de ingresos registradas en el sistema"
                icon="BookOpen"
            >
                <Button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nueva Ley
                </Button>
            </PageHeader>
            <CreateLeyIngresosModal 
                isOpen={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={() => {
                    setIsCreateModalOpen(false);
                    refreshLeyesIngresos();
                }}
            />
            <LeyIngresosDataTable 
                data={leyesIngresos} 
                onDataChange={refreshLeyesIngresos}
                onPageChange={fetchLeyesIngresos}
                currentPage={currentPage}
                totalItems={total}
                pageSize={pageSize}
                isLoading={isLoading}
            />
        </div>
    );
}
