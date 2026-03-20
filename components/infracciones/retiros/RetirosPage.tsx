"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import RetiroDetalleModal from "@/components/infracciones/retiros/RetiroDetalleModal";
import BuscarInfraccionModal from "@/components/infracciones/retiros/BuscarInfraccionModal";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { Plus } from "lucide-react";
import { IGetObjetoRetiroResponse } from "@/interfaces/objetoRetiroInterfaces";

type RetiroRow = {
  id: number;
  folio: string;
  fechaRetiro: string;
  estado: string;
  infraccion: string;
  oficial: string;
  yarda: string;
  monto: number;
};

type Props = {
  objetosRetiro: IGetObjetoRetiroResponse[];
};

export default function RetirosPage({ objetosRetiro }: Props) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _objetosRetiro = objetosRetiro;
  const router = useRouter();
  const [data, setData] = useState<RetiroRow[]>([]);
  const [selected, setSelected] = useState<RetiroRow | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const [openBuscar, setOpenBuscar] = useState(false);

  function handleOpen(row: RetiroRow) {
    setSelected(row);
    setOpenModal(true);
  }

  function handleUpdate(updated: RetiroRow) {
    setData((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    setOpenModal(false);
  }

  return (
    <div>
      <div className="">
        <PageHeader
          title="Gestión de Retiros"
          description="Administra y consulta los retiros de vehículos registrados en el sistema"
          icon="TicketPlus"
        >
          <Button onClick={() => setOpenBuscar(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo retiro
          </Button>
        </PageHeader>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Retiros de Vehículos</CardTitle>
        </CardHeader>
        <CardContent>
          {data.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No hay retiros registrados. Crea uno nuevo para comenzar.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Folio Retiro</TableHead>
                  <TableHead>Fecha Retiro</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Infracción</TableHead>
                  <TableHead>Oficial</TableHead>
                  <TableHead>Yarda</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.folio}</TableCell>
                    <TableCell>{r.fechaRetiro}</TableCell>
                    <TableCell>{r.estado}</TableCell>
                    <TableCell>{r.infraccion}</TableCell>
                    <TableCell>{r.oficial}</TableCell>
                    <TableCell>{r.yarda}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleOpen(r)}>Ver / Liberar</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {selected && (
        <RetiroDetalleModal
          open={openModal}
          onOpenChange={setOpenModal}
          retiro={selected}
          onSave={handleUpdate}
        />
      )}

      <BuscarInfraccionModal
        open={openBuscar}
        onOpenChange={setOpenBuscar}
        onSelect={(infraccion) => {
          // redirigir al formulario nuevo usando el folio en la ruta dinámica
          // asumimos que 'infraccion.folio' contiene un string usable en la ruta
          router.push(`/infracciones/retiros/nuevo/${encodeURIComponent(infraccion.folio)}`);
        }}
      />
    </div>
  );
}
