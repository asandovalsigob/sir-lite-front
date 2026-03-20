"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import React from "react";

// Usamos any aquí porque la respuesta del API tiene campos variados y nombres que
// no están exactamente tipados en la interfaz local `Infraccion` (p.ej. campo
// `observacionesGenerales`, `ubicacionTexto`, etc.). Para el modal de display
// preferimos la flexibilidad y comprobamos la existencia de cada campo en tiempo de ejecución.
interface InfraccionDetailModalProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  infraccion?: any | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InfraccionDetailModal({ infraccion, open, onOpenChange }: InfraccionDetailModalProps) {
  if (!infraccion) return null;

  const fecha = infraccion.fechaHora ? new Date(infraccion.fechaHora).toLocaleString('es-MX') : '—';
  const contribuyente = infraccion.contribuyentes?.nombre || infraccion.infractores_no_registrados?.nombre || '—';
  const tipo = infraccion.tipoInfraccion?.nombre ? `${infraccion.tipoInfraccion.nombre} (${infraccion.tipoInfraccion.codigo || ''})` : '—';
  const oficial = infraccion.oficial ? `${infraccion.oficial.nombre} ${infraccion.oficial.apellidoPaterno || ''}` : '—';
  const estado = infraccion.estadoAdeudo?.nombre || '—';
  const monto = typeof infraccion.montoInfraccion === 'number'
    ? `$${infraccion.montoInfraccion.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : infraccion.montoInfraccion ? `$${Number(infraccion.montoInfraccion).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detalle de Infracción</DialogTitle>
        </DialogHeader>

        <Card className="mb-4">
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-muted-foreground">Folio</div>
                <div className="font-medium">{infraccion.folio || '—'}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Folio Boleta</div>
                <div className="font-medium">{infraccion.folioBoleta || '—'}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Fecha / Hora</div>
                <div className="font-medium">{fecha}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Tipo de infracción</div>
                <div className="font-medium">{tipo}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Infractor / Contribuyente</div>
                <div className="font-medium">{contribuyente}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Estado de adeudo</div>
                <div className="font-medium"><Badge>{estado}</Badge></div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Oficial</div>
                <div className="font-medium">{oficial}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Patrulla</div>
                <div className="font-medium">{infraccion.patrulla?.numeroEconomico || infraccion.patrulla?.placas || '—'}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-4">
          <CardContent>
            <h4 className="font-medium mb-2">Ubicación</h4>
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell className="text-xs text-muted-foreground">Dirección ID</TableCell>
                  <TableCell className="font-medium">{infraccion.idDireccionInfraccion || '—'}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-xs text-muted-foreground">Ubicación (texto)</TableCell>
                  <TableCell className="font-medium">{infraccion.ubicacionTexto || '—'}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-xs text-muted-foreground">Calle</TableCell>
                  <TableCell className="font-medium">{infraccion.calle || '—'}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-xs text-muted-foreground">Colonia</TableCell>
                  <TableCell className="font-medium">{infraccion.colonia || '—'}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-xs text-muted-foreground">Municipio / Estado</TableCell>
                  <TableCell className="font-medium">{infraccion.municipio || '—'} / {infraccion.estado || '—'}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="mb-4">
          <CardContent>
            <h4 className="font-medium mb-2">Detalles y montos</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-muted-foreground">Monto infracción</div>
                <div className="font-mono font-semibold">{monto}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Monto con descuento</div>
                <div className="font-mono font-semibold">{infraccion.montoConDescuento ? `$${Number(infraccion.montoConDescuento).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'}</div>
              </div>
              <div className="col-span-2">
                <div className="text-xs text-muted-foreground">Observaciones generales</div>
                <div className="font-medium">{infraccion.observacionesGenerales || '—'}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <DialogFooter>
          <div className="w-full flex justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cerrar</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default InfraccionDetailModal;
