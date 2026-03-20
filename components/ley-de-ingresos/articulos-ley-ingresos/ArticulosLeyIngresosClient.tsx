"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetArticuloLeyResponse } from "@/interfaces/articulosLeyIngresosInterfaces";
import { getArticulosLeyIngresos } from "@/actions/articulosLeyIngresosActions";
import { IGetLeyIngresosResponse } from "@/interfaces/leyIngresosInterfaces";
import { ArticulosLeyIngresosDataTable } from "@/components/ley-de-ingresos/articulos-ley-ingresos/ArticulosLeyIngresosDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateArticuloLeyModal } from "@/components/ley-de-ingresos/articulos-ley-ingresos/CreateArticuloLeyModal";
import { Button } from "@/components/ui/button";

interface ArticulosLeyIngresosClientProps {
    initialArticulos: IGetArticuloLeyResponse[];
    totalItems: number;
    pageSize: number;
    leyesIngresos: IGetLeyIngresosResponse[];
}

export function ArticulosLeyIngresosClient({ 
    initialArticulos, 
    totalItems, 
    pageSize,
    leyesIngresos 
}: ArticulosLeyIngresosClientProps) {
    const [articulos, setArticulos] = useState<IGetArticuloLeyResponse[]>(initialArticulos);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(totalItems);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function fetchArticulos(page: number) {
        setIsLoading(true);
        try {
            const response = await getArticulosLeyIngresos(page, pageSize);
            if (!response.error) {
                setArticulos(response.data || []);
                setTotal(response.total || 0);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("Error fetching artículos:", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshArticulos() {
        setCurrentPage(1);
        await fetchArticulos(1);
    }

    return (
        <div className="relative w-full space-y-6">
            <PageHeader
                title="Gestión de Artículos de Ley"
                description="Administra los artículos, fracciones e incisos de las leyes de ingresos"
                icon="FileText"
            >
                <Button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nuevo Artículo
                </Button>
            </PageHeader>
            <CreateArticuloLeyModal 
                isOpen={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={() => {
                    setIsCreateModalOpen(false);
                    refreshArticulos();
                }}
                leyesIngresos={leyesIngresos}
            />
            <ArticulosLeyIngresosDataTable 
                data={articulos} 
                onDataChange={refreshArticulos}
                onPageChange={fetchArticulos}
                currentPage={currentPage}
                totalItems={total}
                pageSize={pageSize}
                isLoading={isLoading}
                leyesIngresos={leyesIngresos}
            />
        </div>
    );
}
