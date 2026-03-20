"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetUsoVehiculoResponse } from "@/interfaces/usosVehiculoInterface";
import { getUsosVehiculo } from "@/actions/usosVehiculoActions";
import { UsoVehiculoDataTable } from "@/components/administracion/usos-vehiculo/UsoVehiculoDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateUsoVehiculoModal } from "@/components/administracion/usos-vehiculo/CreateUsoVehiculoModal";
import { Button } from "@/components/ui/button";

interface UsoVehiculoClientProps {
    initialUsosVehiculo: IGetUsoVehiculoResponse[];
    totalItems: number;
    pageSize: number;
}

export function UsoVehiculoClient({ initialUsosVehiculo, totalItems, pageSize }: UsoVehiculoClientProps) {
    const [usosVehiculo, setUsosVehiculo] = useState<IGetUsoVehiculoResponse[]>(initialUsosVehiculo);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(totalItems);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function fetchUsosVehiculo(page: number) {
        setIsLoading(true);
        try {
            const response = await getUsosVehiculo(page, pageSize);
            if (!response.error) {
                setUsosVehiculo(response.data || []);
                setTotal(response.total || 0);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("Error fetching usos de vehículos:", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshUsosVehiculo() {
        setCurrentPage(1);
        await fetchUsosVehiculo(1);
    }

    return (
        <div className="relative w-full space-y-6">
            <PageHeader
                title="Gestión de Usos de Vehículos"
                description="Administra y consulta los usos de vehículos registrados en el sistema"
                icon="Truck"
            >
                <Button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nuevo Uso de Vehículo
                </Button>
            </PageHeader>
            <CreateUsoVehiculoModal 
                isOpen={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={() => {
                    setIsCreateModalOpen(false);
                    refreshUsosVehiculo();
                }}
            />
            <UsoVehiculoDataTable 
                data={usosVehiculo} 
                onDataChange={refreshUsosVehiculo}
                onPageChange={fetchUsosVehiculo}
                currentPage={currentPage}
                totalItems={total}
                pageSize={pageSize}
                isLoading={isLoading}
            />
        </div>
    );
}
