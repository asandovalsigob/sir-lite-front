"use client";

import { IGetRetiroResponse } from "@/interfaces/retirosInterfaces";
import { IGetEstadoRetiroResponse } from "@/interfaces/estadosRetiroInterfaces";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ViewRetiroModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  retiro: IGetRetiroResponse;
  estadosRetiro: IGetEstadoRetiroResponse[];
}

export function ViewRetiroModal({
  isOpen,
  onOpenChange,
  retiro,
  estadosRetiro,
}: ViewRetiroModalProps) {
  const formatDateTime = (value?: string | null) =>
    value ? new Date(value).toLocaleString("es-MX") : "-";

  const formatCurrency = (value?: number | null) =>
    value ? new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(value) : "-";

  const yardaNombre = retiro.yardas?.nombre ?? "-";
  const gruaNombre = retiro.gruas?.nombre ?? "-";
  const Display = ({ value }: { value: string }) => (
    <div className="rounded-md border bg-white px-3 py-2 text-sm text-foreground min-h-[2.5rem]">
      {value?.toString().trim() || "-"}
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl max-h-[90vh] p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-accent flex items-center justify-center">
                <Package className="h-6 w-6 text-white" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold text-gray-800">Información de la Garantía</DialogTitle>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-sm text-muted-foreground">Folio:</p>
                  <Badge variant="outline" className="font-mono">{retiro.folioRetiro || "-"}</Badge>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Badge>{retiro.estados_retiro?.codigo.replaceAll("_", " ").toUpperCase() || estadosRetiro.find(e => e.idEstadoRetiro === retiro.idEstadoRetiro)?.codigo.replaceAll("_", " ").toUpperCase() || retiro.estadoRetiro}</Badge>
            </div>
          </div>
        </DialogHeader>

        <div className="max-h-[78vh] overflow-y-auto px-6 pb-6 pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Información de la Infracción */}
            <section className="rounded-lg border p-4 space-y-3 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <p className="text-xs font-bold uppercase text-accent">Información de la Infracción</p>
              </div>
              <div className="space-y-2">
                <Label className="">Folio de Infracción</Label>
                <Display value={retiro.infracciones?.folio || "-"} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="">Fecha del Retiro</Label>
                  <Display value={formatDateTime(retiro.fechaRetiro)} />
                </div>
                <div className="space-y-2">
                  <Label className="">Estado de Bienes</Label>
                  <Display value={retiro.estadoBienes || "-"} />
                </div>
              </div>
            </section>

            {/* Objeto Retirado */}
            <section className="rounded-lg border p-4 space-y-3 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <p className="text-xs font-bold uppercase text-accent">Objeto Retirado / Garantía</p>
              </div>
              <div className="space-y-2">
                <Label className="">Tipo</Label>
                <Display value={retiro.objetos_retiro?.nombre || "-"} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="">Código</Label>
                  <Display value={retiro.objetos_retiro?.codigo || "-"} />
                </div>
                <div className="space-y-2">
                  <Label className="">Descripción</Label>
                  <Display value={retiro.objetos_retiro?.descripcion || "-"} />
                </div>
              </div>
            </section>

            {/* Fundamento Legal */}
            <section className="rounded-lg border p-4 space-y-3 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <p className="text-xs font-bold uppercase text-accent">Fundamento Legal</p>
              </div>
              <div className="space-y-2">
                <Label className="">Nombre</Label>
                <Display value={retiro.fundamentos_legales?.nombre || "-"} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="">Código</Label>
                  <Display value={retiro.fundamentos_legales?.codigo || "-"} />
                </div>
                <div className="space-y-2">
                  <Label className="">Tipo</Label>
                  <Display value={retiro.fundamentos_legales?.tipoFundamento || "-"} />
                </div>
              </div>
              {retiro.fundamentos_legales?.articuloCompleto && (
                <div className="space-y-2">
                  <Label className="text-amber-900">Artículo</Label>
                  <Display value={retiro.fundamentos_legales.articuloCompleto} />
                </div>
              )}
            </section>

            {/* Oficial Responsable */}
            <section className="rounded-lg border p-4 space-y-3 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <p className="text-xs font-bold uppercase text-accent">Oficial Responsable</p>
              </div>
              <div className="space-y-2">
                <Label className="">Nombre Completo</Label>
                <Display
                  value={`${retiro.oficial_retiro?.nombre || "-"} ${retiro.oficial_retiro?.apellidoPaterno || ""} ${retiro.oficial_retiro?.apellidoMaterno || ""}`.trim() || "-"}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="">Número de Oficial</Label>
                  <Display value={retiro.oficial_retiro?.numeroOficial || "-"} />
                </div>
                <div className="space-y-2">
                  <Label className="">Folio de Retiro</Label>
                  <Display value={retiro.folioRetiro || "-"} />
                </div>
              </div>
            </section>

            {/* Inventario y Observaciones */}
            <section className="rounded-lg border p-4 space-y-3 shadow-sm lg:col-span-2">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <p className="text-xs font-bold uppercase text-accent">Inventario y Observaciones</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="">Inventario de Bienes</Label>
                  <div className="rounded-md border bg-white px-3 py-2 text-sm text-foreground min-h-[4rem]">
                    {retiro.inventarioBienes || "-"}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="">Observaciones del Retiro</Label>
                  <div className="rounded-md border bg-white px-3 py-2 text-sm text-foreground min-h-[4rem]">
                    {retiro.observacionesRetiro || "-"}
                  </div>
                </div>
              </div>
            </section>

            {/* Logística y Resguardo */}
            {(retiro.idYarda || retiro.numeroGuiaGrua) && (
              <section className="rounded-lg border p-4 space-y-3 shadow-sm lg:col-span-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-accent" />
                  <p className="text-xs font-bold uppercase text-accent">Logística y Resguardo</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="space-y-2">
                    <Label className="">Yarda</Label>
                    <Display value={yardaNombre} />
                  </div>
                  <div className="space-y-2">
                    <Label className="">Fecha de Ingreso</Label>
                    <Display value={formatDateTime(retiro.fechaIngresoYarda)} />
                  </div>
                  <div className="space-y-2">
                    <Label className="">Número de Guía</Label>
                    <Display value={retiro.numeroGuiaGrua || "-"} />
                  </div>
                  <div className="space-y-2">
                    <Label className="">Grúa</Label>
                    <Display value={gruaNombre} />
                  </div>
                </div>
              </section>
            )}

            {/* Estado y Liberación */}
            <section className="rounded-lg border p-4 space-y-3 shadow-sm lg:col-span-2">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <p className="text-xs font-bold uppercase text-accent">Estado y Liberación</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* <div className="space-y-2">
                  <Label className="">Estado</Label>
                  <Display 
                    value={retiro.estados_retiro?.codigo.replaceAll("_", " ").toUpperCase() || estadosRetiro.find(e => e.idEstadoRetiro === retiro.idEstadoRetiro)?.codigo.replaceAll("_", " ").toUpperCase() || retiro.estadoRetiro} 
                  />
                </div> */}
                <div className="space-y-2">
                  <Label className="">Fecha de Liberación</Label>
                  <Display value={formatDateTime(retiro.fechaLiberacion)} />
                </div>
                <div className="space-y-2">
                  <Label className="">Monto de Liberación</Label>
                  <Display value={formatCurrency(retiro.montoLiberacion)} />
                </div>
              </div>
            </section>

            {/* Auditoría */}
            <section className="rounded-lg border  p-4 space-y-3 shadow-sm lg:col-span-2">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-accent" />
                <p className="text-xs font-bold uppercase text-accent">Información de Auditoría</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="">Fecha de Registro</Label>
                  <Display value={formatDateTime(retiro.fechaRegistro)} />
                </div>
                <div className="space-y-2">
                  <Label className="">Última Actualización</Label>
                  <Display value={formatDateTime(retiro.fechaUltimaActualizacion)} />
                </div>
              </div>
            </section>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
