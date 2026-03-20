"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetCajaResponse } from "@/interfaces/infracciones/cajasInterface";
import { getCajas } from "@/actions/cajasActions";
import { CajasDataTable } from "@/components/infracciones/cajas/CajasDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateCajaModal } from "@/components/infracciones/cajas/CreateCajaModal";
import { Button } from "@/components/ui/button";

interface CajasClientProps {
    initialCajas: IGetCajaResponse[];
    totalItems: number;
    pageSize: number;
}

export function CajasClient({ initialCajas, totalItems, pageSize }: CajasClientProps) {
    const [cajas, setCajas] = useState<IGetCajaResponse[]>(initialCajas);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(totalItems);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function fetchCajas(page: number) {
        setIsLoading(true);
        try {
            const response = await getCajas(page, pageSize);
            if (!response.error) {
                setCajas(response.data || []);
                setTotal(response.total || 0);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("Error fetching cajas:", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshCajas() {
        setCurrentPage(1);
        await fetchCajas(1);
    }

    return (
        <div className="relative w-full space-y-6">
            <PageHeader
                title="Gestión de Cajas"
                description="Administra y consulta las cajas registradas en el sistema"
                icon="Briefcase"
            >
                <Button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nueva Caja
                </Button>
            </PageHeader>
            <CreateCajaModal
                isOpen={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={() => {
                    setIsCreateModalOpen(false);
                    refreshCajas();
                }}
            />
            <CajasDataTable
                data={cajas}
                onDataChange={refreshCajas}
                onPageChange={fetchCajas}
                currentPage={currentPage}
                totalItems={total}
                pageSize={pageSize}
                isLoading={isLoading}
            />
        </div>
    );
}
