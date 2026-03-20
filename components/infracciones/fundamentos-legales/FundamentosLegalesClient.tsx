"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetFundamentoLegalResponse } from "@/interfaces/fundamentosLegalesInterfaces";
import { getFundamentosLegales } from "@/actions/fundamentosLegalesActions";
import { FundamentosLegalesDataTable } from "@/components/infracciones/fundamentos-legales/FundamentosLegalesDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateFundamentoLegalModal } from "@/components/infracciones/fundamentos-legales/CreateFundamentoLegalModal";
import { Button } from "@/components/ui/button";

interface FundamentosLegalesClientProps {
    initialFundamentos: IGetFundamentoLegalResponse[];
    totalItems: number;
    pageSize: number;
}

export function FundamentosLegalesClient({ 
    initialFundamentos, 
    totalItems, 
    pageSize 
}: FundamentosLegalesClientProps) {
    const [fundamentos, setFundamentos] = useState<IGetFundamentoLegalResponse[]>(initialFundamentos);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(totalItems);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function fetchFundamentos(page: number) {
        setIsLoading(true);
        try {
            const response = await getFundamentosLegales(page, pageSize);
            if (!response.error) {
                setFundamentos(response.data || []);
                setTotal(response.total || 0);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("Error fetching fundamentos:", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshFundamentos() {
        setCurrentPage(1);
        await fetchFundamentos(1);
    }

    return (
        <div className="relative w-full space-y-6">
            <PageHeader
                title="Gestión de Fundamentos Legales"
                description="Administra los fundamentos legales que respaldan las infracciones"
                icon="Scale"
            >
                <Button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nuevo Fundamento
                </Button>
            </PageHeader>
            <CreateFundamentoLegalModal 
                isOpen={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={() => {
                    setIsCreateModalOpen(false);
                    refreshFundamentos();
                }}
            />
            <FundamentosLegalesDataTable 
                data={fundamentos} 
                onDataChange={refreshFundamentos}
                onPageChange={fetchFundamentos}
                currentPage={currentPage}
                totalItems={total}
                pageSize={pageSize}
                isLoading={isLoading}
            />
        </div>
    );
}
