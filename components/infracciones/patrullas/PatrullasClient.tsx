"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetPatrullaResponse } from "@/interfaces/vehicular/patrullasInterface";
import { getPatrullas } from "@/actions/patrullasActions";
import { PatrullasDataTable } from "@/components/infracciones/patrullas/PatrullasDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreatePatrullaModal } from "@/components/infracciones/patrullas/CreatePatrullaModal";
import { Button } from "@/components/ui/button";

interface PatrullasClientProps {
    initialPatrullas: IGetPatrullaResponse[];
    totalItems: number;
    pageSize: number;
}

export function PatrullasClient({ initialPatrullas, totalItems, pageSize }: PatrullasClientProps) {
    const [patrullas, setPatrullas] = useState<IGetPatrullaResponse[]>(initialPatrullas);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(totalItems);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function fetchPatrullas(page: number) {
        setIsLoading(true);
        try {
            const response = await getPatrullas(page, pageSize);
            if (!response.error) {
                setPatrullas(response.data || []);
                setTotal(response.total || 0);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("Error fetching patrullas:", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshPatrullas() {
        setCurrentPage(1);
        await fetchPatrullas(1);
    }

    return (
        <div className="relative w-full space-y-6">
            <PageHeader
                title="Gestión de Patrullas"
                description="Administra y consulta las patrullas registradas en el sistema"
                icon="Shield"
            >
                <Button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nueva Patrulla
                </Button>
            </PageHeader>
            <CreatePatrullaModal 
                isOpen={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={() => {
                    setIsCreateModalOpen(false);
                    refreshPatrullas();
                }}
            />
            <PatrullasDataTable 
                data={patrullas} 
                onDataChange={refreshPatrullas}
                onPageChange={fetchPatrullas}
                currentPage={currentPage}
                totalItems={total}
                pageSize={pageSize}
                isLoading={isLoading}
            />
        </div>
    );
}
