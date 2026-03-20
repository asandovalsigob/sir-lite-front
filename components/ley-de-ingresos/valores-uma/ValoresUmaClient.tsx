"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetValorUmaResponse } from "@/interfaces/valoresUmaInterfaces";
import { getValoresUma } from "@/actions/valoresUmaActions";
import { ValoresUmaDataTable } from "@/components/ley-de-ingresos/valores-uma/ValoresUmaDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateValorUmaModal } from "@/components/ley-de-ingresos/valores-uma/CreateValorUmaModal";
import { Button } from "@/components/ui/button";

interface ValoresUmaClientProps {
    initialValores: IGetValorUmaResponse[];
}

export function ValoresUmaClient({ initialValores }: ValoresUmaClientProps) {
    const [valores, setValores] = useState<IGetValorUmaResponse[]>(initialValores);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function refreshValores() {
        setIsLoading(true);
        try {
            const response = await getValoresUma();
            if (!response.error) {
                setValores(response.data || []);
            }
        } catch (error) {
            console.error("Error fetching valores UMA:", error);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="relative w-full space-y-6">
            <PageHeader
                title="Gestión de Valores UMA"
                description="Administra los valores de la Unidad de Medida y Actualización (UMA)"
                icon="DollarSign"
            >
                <Button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nuevo Valor UMA
                </Button>
            </PageHeader>
            <CreateValorUmaModal 
                isOpen={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={() => {
                    setIsCreateModalOpen(false);
                    refreshValores();
                }}
            />
            <ValoresUmaDataTable 
                data={valores} 
                onDataChange={refreshValores}
                isLoading={isLoading}
            />
        </div>
    );
}
