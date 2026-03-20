"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { getMetodosPago } from "@/actions/metodosPagoActions";
import { CreateMetodoPagoModal } from "@/components/infracciones/metodos-pago/CreateMetodoPagoModal";
import { MetodosPagoDataTable } from "@/components/infracciones/metodos-pago/MetodosPagoDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { IGetMetodoPagoResponse } from "@/interfaces/infracciones/metodosPagoInterface";

interface MetodosPagoClientProps {
    initialMetodosPago: IGetMetodoPagoResponse[];
    totalItems: number;
    pageSize: number;
}

export function MetodosPagoClient({ initialMetodosPago, totalItems, pageSize }: MetodosPagoClientProps) {
    const [metodosPago, setMetodosPago] = useState<IGetMetodoPagoResponse[]>(initialMetodosPago);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(totalItems);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function fetchMetodosPago(page: number) {
        setIsLoading(true);
        try {
            const response = await getMetodosPago(page, pageSize);
            if (!response.error) {
                setMetodosPago(response.data || []);
                setTotal(response.total || 0);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("Error fetching métodos de pago:", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshMetodosPago() {
        setCurrentPage(1);
        await fetchMetodosPago(1);
    }

    return (
        <div className="relative w-full space-y-6">
            <PageHeader
                title="Gestión de Métodos de Pago"
                description="Administra y consulta los métodos de pago registrados en el sistema"
                icon="CreditCard"
            >
                <Button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nuevo Método de Pago
                </Button>
            </PageHeader>
            <CreateMetodoPagoModal
                isOpen={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={() => {
                    setIsCreateModalOpen(false);
                    refreshMetodosPago();
                }}
            />
            <MetodosPagoDataTable
                data={metodosPago}
                onDataChange={refreshMetodosPago}
                onPageChange={fetchMetodosPago}
                currentPage={currentPage}
                totalItems={total}
                pageSize={pageSize}
                isLoading={isLoading}
            />
        </div>
    );
}
