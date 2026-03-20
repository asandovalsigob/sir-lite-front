"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetDescuentoResponse } from "@/interfaces/ley-de-ingresos/descuentosInterface";
import { getDescuentos } from "@/actions/descuentosActions";
import { DescuentosDataTable } from "@/components/ley-de-ingresos/descuentos/DescuentosDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateDescuentoModal } from "@/components/ley-de-ingresos/descuentos/CreateDescuentoModal";
import { Button } from "@/components/ui/button";

interface DescuentosClientProps {
    initialDescuentos: IGetDescuentoResponse[];
    totalItems: number;
    pageSize: number;
}

export function DescuentosClient({ initialDescuentos, totalItems, pageSize }: DescuentosClientProps) {
    const [descuentos, setDescuentos] = useState<IGetDescuentoResponse[]>(initialDescuentos);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(totalItems);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function fetchDescuentos(page: number) {
        setIsLoading(true);
        try {
            const response = await getDescuentos(page, pageSize);
            if (!response.error) {
                setDescuentos(response.data || []);
                setTotal(response.total || 0);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("Error fetching descuentos:", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshDescuentos() {
        setCurrentPage(1);
        await fetchDescuentos(1);
    }

    return (
        <div className="relative w-full space-y-6">
            <PageHeader
                title="Gestión de Descuentos"
                description="Administra y consulta los descuentos registrados en el sistema"
                icon="Percent"
            >
                <Button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nuevo Descuento
                </Button>
            </PageHeader>
            <CreateDescuentoModal
                isOpen={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={() => {
                    setIsCreateModalOpen(false);
                    refreshDescuentos();
                }}
            />
            <DescuentosDataTable
                data={descuentos}
                onDataChange={refreshDescuentos}
                onPageChange={fetchDescuentos}
                currentPage={currentPage}
                totalItems={total}
                pageSize={pageSize}
                isLoading={isLoading}
            />
        </div>
    );
}
