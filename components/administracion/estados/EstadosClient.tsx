"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetEstadoResponse } from "@/interfaces/estadosInterface";
import { getEstados } from "@/actions/estadosActions";
import { EstadosDataTable } from "@/components/administracion/estados/EstadosDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateEstadoModal } from "@/components/administracion/estados/CreateEstadoModal";
import { Button } from "@/components/ui/button";

interface EstadosClientProps {
    initialEstados: IGetEstadoResponse[];
    totalItems: number;
    pageSize: number;
}

export function EstadosClient({ initialEstados, totalItems, pageSize }: EstadosClientProps) {
    const [estados, setEstados] = useState<IGetEstadoResponse[]>(initialEstados);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(totalItems);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function fetchEstados(page: number) {
        setIsLoading(true);
        try {
            const response = await getEstados(page, pageSize);
            if (!response.error) {
                setEstados(response.data || []);
                setTotal(response.total || 0);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("❌ Error fetching estados:", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshEstados() {
        setCurrentPage(1);
        await fetchEstados(1);
    }

    return (
        <div className="relative w-full space-y-6">
            <PageHeader
                title="Gestión de Estados"
                description="Administra y consulta los estados registrados en el sistema"
                icon="MapPin"
            >
                <Button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nuevo Estado
                </Button>
            </PageHeader>
            <CreateEstadoModal 
                isOpen={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={() => {
                    setIsCreateModalOpen(false);
                    refreshEstados();
                }}
            />
            <EstadosDataTable 
                data={estados} 
                onDataChange={refreshEstados}
                onPageChange={fetchEstados}
                currentPage={currentPage}
                totalItems={total}
                pageSize={pageSize}
                isLoading={isLoading}
            />
        </div>
    );
}
