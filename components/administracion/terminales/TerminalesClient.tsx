"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetTerminalResponse } from "@/interfaces/terminalesInterface";
import { getTerminales } from "@/actions/terminalesActions";
import { TerminalesDataTable } from "@/components/administracion/terminales/TerminalesDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateTerminalModal } from "@/components/administracion/terminales/CreateTerminalModal";
import { Button } from "@/components/ui/button";

interface TerminalesClientProps {
    initialTerminales: IGetTerminalResponse[];
    totalItems: number;
    pageSize: number;
}

export function TerminalesClient({ initialTerminales, totalItems, pageSize }: TerminalesClientProps) {
    const [terminales, setTerminales] = useState<IGetTerminalResponse[]>(initialTerminales);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(totalItems);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function fetchTerminales(page: number) {
        setIsLoading(true);
        try {
            const response = await getTerminales(page, pageSize);
            if (!response.error) {
                setTerminales(response.data || []);
                setTotal(response.total || 0);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("❌ Error fetching terminales:", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshTerminales() {
        setCurrentPage(1);
        await fetchTerminales(1);
    }

    return (
        <div className="relative w-full space-y-6">
            <PageHeader
                title="Gestión de Terminales"
                description="Administra y consulta las terminales registradas en el sistema"
                icon="Wifi"
            >
                <Button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nueva Terminal
                </Button>
            </PageHeader>
            <CreateTerminalModal 
                isOpen={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={() => {
                    setIsCreateModalOpen(false);
                    refreshTerminales();
                }}
            />
            <TerminalesDataTable 
                data={terminales} 
                onDataChange={refreshTerminales}
                onPageChange={fetchTerminales}
                currentPage={currentPage}
                totalItems={total}
                pageSize={pageSize}
                isLoading={isLoading}
            />
        </div>
    );
}
