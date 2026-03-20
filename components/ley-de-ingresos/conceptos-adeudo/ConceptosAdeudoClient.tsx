"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { IGetConceptoAdeudoResponse } from "@/interfaces/conceptosAdeudoInterfaces";
import { IGetTipoAdeudoResponse } from "@/interfaces/tiposAdeudoInterfaces";
import { IGetLeyIngresosResponse } from "@/interfaces/leyIngresosInterfaces";
import { IGetArticuloLeyResponse } from "@/interfaces/articulosLeyIngresosInterfaces";
import { IGetFundamentoLegalResponse } from "@/interfaces/fundamentosLegalesInterfaces";
import { getConceptosAdeudo } from "@/actions/conceptosAdeudoActions";
import { ConceptosAdeudoDataTable } from "@/components/ley-de-ingresos/conceptos-adeudo/ConceptosAdeudoDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreateConceptoAdeudoModal } from "@/components/ley-de-ingresos/conceptos-adeudo/CreateConceptoAdeudoModal";
import { Button } from "@/components/ui/button";

interface ConceptosAdeudoClientProps {
    initialConceptos: IGetConceptoAdeudoResponse[];
    tiposAdeudo: IGetTipoAdeudoResponse[];
    leyes: IGetLeyIngresosResponse[];
    articulos: IGetArticuloLeyResponse[];
    fundamentos: IGetFundamentoLegalResponse[];
    totalItems: number;
    pageSize: number;
}

export function ConceptosAdeudoClient({ 
    initialConceptos, 
    tiposAdeudo,
    leyes,
    articulos,
    fundamentos,
    totalItems, 
    pageSize 
}: ConceptosAdeudoClientProps) {
    const [conceptos, setConceptos] = useState<IGetConceptoAdeudoResponse[]>(initialConceptos);
    const [currentPage, setCurrentPage] = useState(1);
    const [total, setTotal] = useState(totalItems);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    async function fetchConceptos(page: number) {
        setIsLoading(true);
        try {
            const response = await getConceptosAdeudo(page, pageSize);
            if (!response.error) {
                setConceptos(response.data || []);
                setTotal(response.total || 0);
                setCurrentPage(page);
            }
        } catch (error) {
            console.error("Error fetching conceptos:", error);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshConceptos() {
        setCurrentPage(1);
        await fetchConceptos(1);
    }

    return (
        <div className="relative w-full space-y-6">
            <PageHeader
                title="Gestión de Conceptos de Adeudo"
                description="Administra los conceptos de adeudo vinculados a tipos, leyes, artículos y fundamentos legales"
                icon="Banknote"
            >
                <Button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="gap-2"
                >
                    <Plus className="h-4 w-4" />
                    Nuevo Concepto
                </Button>
            </PageHeader>
            <CreateConceptoAdeudoModal 
                isOpen={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                onSuccess={() => {
                    setIsCreateModalOpen(false);
                    refreshConceptos();
                }}
                tiposAdeudo={tiposAdeudo}
                leyes={leyes}
                articulos={articulos}
                fundamentos={fundamentos}
            />
            <ConceptosAdeudoDataTable 
                data={conceptos} 
                onDataChange={refreshConceptos}
                onPageChange={fetchConceptos}
                currentPage={currentPage}
                totalItems={total}
                pageSize={pageSize}
                isLoading={isLoading}
                tiposAdeudo={tiposAdeudo}
                leyes={leyes}
                articulos={articulos}
                fundamentos={fundamentos}
            />
        </div>
    );
}
