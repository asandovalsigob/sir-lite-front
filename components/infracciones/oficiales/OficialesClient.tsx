"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { getOficiales } from "@/actions/oficialessActions";
import { OficialesDataTable } from "@/components/infracciones/oficiales/OficialesDataTable";
import { IGetOficialResponse } from "@/interfaces/vehicular/oficialesInterface";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateOficialModal } from "@/components/infracciones/oficiales/CreateOficialModal";
import { Button } from "@/components/ui/button";

interface OficialesClientProps {
    initialOficiales: IGetOficialResponse[];
    totalItems: number;
    pageSize: number;
}

export function OficialesClient({ initialOficiales, totalItems, pageSize }: OficialesClientProps) {
    const [oficiales, setOficiales] = useState<IGetOficialResponse[]>(initialOficiales);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(totalItems);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function fetchOficiales(page: number) {
        setIsLoading(true);
        try {
            const response = await getOficiales(page, pageSize);
            if (!response.error) {
                setOficiales(response.data || []);
                setTotal(response.total || 0);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("Error fetching oficiales:", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshOficiales() {
        setCurrentPage(1);
        await fetchOficiales(1);
    }

    return (
        <div className="relative w-full space-y-6">
            <PageHeader
                title="Gestión de Oficiales"
                description="Administra y consulta los oficiales registrados en el sistema"
                icon="Shield"
            >
                <Button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nuevo Oficial
                </Button>
            </PageHeader>
            <CreateOficialModal 
                isOpen={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={() => {
                    setIsCreateModalOpen(false);
                    refreshOficiales();
                }}
            />
            <OficialesDataTable 
                data={oficiales}
                onDataChange={refreshOficiales}
                onPageChange={fetchOficiales}
                currentPage={currentPage}
                totalItems={total}
                pageSize={pageSize}
                isLoading={isLoading}
            />
        </div>
    );
}
