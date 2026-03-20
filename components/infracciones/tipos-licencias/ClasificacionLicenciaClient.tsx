"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetClasificacionLicenciaResponse } from "@/interfaces/clasificacionLicenciaInterfaces";
import { getClasificacionLicencias } from "@/actions/clasificacionLicenciaActions";
import { ClasificacionLicenciaDataTable } from "@/components/infracciones/tipos-licencias/ClasificacionLicenciaDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateClasificacionLicenciaModal } from "@/components/infracciones/tipos-licencias/CreateClasificacionLicenciaModal";
import { Button } from "@/components/ui/button";

interface ClasificacionLicenciaClientProps {
    initialData: IGetClasificacionLicenciaResponse[];
    totalItems: number;
    pageSize: number;
}

export function ClasificacionLicenciaClient({ initialData, totalItems, pageSize }: ClasificacionLicenciaClientProps) {
    const [clasificaciones, setClasificaciones] = useState<IGetClasificacionLicenciaResponse[]>(initialData);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(totalItems);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function fetchClasificaciones(page: number) {
        setIsLoading(true);
        try {
            const response = await getClasificacionLicencias(page, pageSize);
            if (!response.error) {
                setClasificaciones(response.data || []);
                setTotal(response.total || 0);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("Error fetching clasificaciones:", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshClasificaciones() {
        setCurrentPage(1);
        await fetchClasificaciones(1);
    }

    return (
        <div className="relative w-full space-y-6">
            <PageHeader
                title="Gestión de Tipos de Licencias"
                description="Administra y consulta las clasificaciones de licencias de conducir registradas en el sistema"
                icon="CreditCard"
            >
                <Button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nuevo Tipo de Licencia
                </Button>
            </PageHeader>
            <CreateClasificacionLicenciaModal 
                isOpen={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={() => {
                    setIsCreateModalOpen(false);
                    refreshClasificaciones();
                }}
            />
            <ClasificacionLicenciaDataTable 
                data={clasificaciones} 
                onDataChange={refreshClasificaciones}
                onPageChange={fetchClasificaciones}
                currentPage={currentPage}
                totalItems={total}
                pageSize={pageSize}
                isLoading={isLoading}
            />
        </div>
    );
}
