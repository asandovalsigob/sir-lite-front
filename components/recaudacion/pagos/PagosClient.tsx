"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { IGetPagoResponse } from "@/interfaces/pagosInterfaces";
import { getPagos } from "@/actions/pagosActions";
import { PagosDataTable } from "./PagosDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { CreatePagoModal } from "./CreatePagoModal";
import { Button } from "@/components/ui/button";
import { IGetMetodoPagoResponse } from "@/interfaces/infracciones/metodosPagoInterface";
import { IGetCajaResponse } from "@/interfaces/infracciones/cajasInterface";
import { IGetTerminalResponse } from "@/interfaces/terminalesInterface";
import { Contribuyente } from "@/actions/contribuyenteActions";
import { IGetTipoAdeudoResponse } from "@/interfaces/tiposAdeudoInterfaces";

interface PagosClientProps {
  initialData: IGetPagoResponse[];
  totalItems: number;
  pageSize: number;
  metodosPago: IGetMetodoPagoResponse[];
  cajas: IGetCajaResponse[];
  terminales: IGetTerminalResponse[];
  contribuyentes: Contribuyente[];
  tiposAdeudo: IGetTipoAdeudoResponse[];
}

export function PagosClient({ 
  initialData, 
  totalItems, 
  pageSize,
  metodosPago,
  cajas,
  terminales,
  contribuyentes,
  tiposAdeudo,
}: PagosClientProps) {
  const [data, setData] = useState<IGetPagoResponse[]>(initialData);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(totalItems);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function fetchData(page: number) {
    setIsLoading(true);
    try {
      const response = await getPagos(page, pageSize);
      if (!response.error) {
        setData(response.data || []);
        setTotal(response.total || 0);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error("❌ Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function refreshData() {
    setCurrentPage(1);
    await fetchData(1);
  }

  return (
    <div className="relative w-full space-y-6">
      <PageHeader
        title="Gestión de Pagos"
        description="Administra los registros de pagos del sistema"
        icon="DollarSign"
      >
        <Button 
          onClick={() => setIsCreateModalOpen(true)}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Nuevo Pago
        </Button>
      </PageHeader>
      <CreatePagoModal 
        isOpen={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onSuccess={() => {
          setIsCreateModalOpen(false);
          refreshData();
        }}
        metodosPago={metodosPago}
        cajas={cajas}
        terminales={terminales}
        contribuyentes={contribuyentes}
        tiposAdeudo={tiposAdeudo}
      />
      <PagosDataTable 
        data={data} 
        onDataChange={refreshData}
        onPageChange={fetchData}
        currentPage={currentPage}
        totalItems={total}
        pageSize={pageSize}
        isLoading={isLoading}
        metodosPago={metodosPago}
        cajas={cajas}
        terminales={terminales}
        contribuyentes={contribuyentes}
        tiposAdeudo={tiposAdeudo}
      />
    </div>
  );
}
