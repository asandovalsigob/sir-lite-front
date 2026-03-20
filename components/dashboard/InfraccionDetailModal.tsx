'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface ContribuyenteModal {
  idContribuyente?: string | number;
  nombre?: string;
  rfc?: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
}

interface TipoInfraccionModal {
  idTipoInfraccion?: string | number;
  codigo?: string;
  nombre?: string;
  descripcion?: string;
}

interface EstadoAdeudoModal {
  idEstado?: string | number;
  nombre?: string;
  descripcion?: string;
}

interface InfractorNoRegistradoModal {
  idInfractorNoRegistrado?: string | number;
  nombre?: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
}

interface InfraccionCompleta {
  idInfraccion: string | number;
  folio: string;
  fechaHora: string;
  montoInfraccion: string | number;
  // Hacer estos campos opcionales y con estructura flexible
  tipoInfraccion?: TipoInfraccionModal | null;
  contribuyentes?: ContribuyenteModal | null;
  estados_adeudo?: EstadoAdeudoModal | null;
  infractores_no_registrados?: InfractorNoRegistradoModal | null;
  direccion: string;
  oficialNombre: string;
  observacionesGenerales?: string;
  // Campos adicionales que pueden existir
  folioBoleta?: string;
  idOficial?: string | number;
  idDireccionInfraccion?: string | number;
}

export default function InfraccionDetailModal({
  infraccion,
  open,
  onOpenChange
}: {
  infraccion: InfraccionCompleta | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!infraccion) return null;

  const monto = typeof infraccion.montoInfraccion === 'string' 
    ? parseFloat(infraccion.montoInfraccion) 
    : (infraccion.montoInfraccion || 0);

  // Helper para obtener el nombre del tipo de infracción de forma segura
  const getTipoInfraccionNombre = () => {
    if (!infraccion.tipoInfraccion) return 'No especificado';
    if (typeof infraccion.tipoInfraccion === 'object' && infraccion.tipoInfraccion !== null) {
      return infraccion.tipoInfraccion.nombre || 'No especificado';
    }
    return 'No especificado';
  };

  // Helper para obtener el nombre del estado de forma segura
  const getEstadoNombre = () => {
    if (!infraccion.estados_adeudo) return 'Sin estado';
    if (typeof infraccion.estados_adeudo === 'object' && infraccion.estados_adeudo !== null) {
      return infraccion.estados_adeudo.nombre || 'Sin estado';
    }
    return 'Sin estado';
  };

  // Helper para obtener el nombre del contribuyente de forma segura
  const getNombreContribuyente = () => {
    if (!infraccion.contribuyentes) {
      // Si no hay contribuyente, verificar si hay infractor no registrado
      if (infraccion.infractores_no_registrados) {
        const inf = infraccion.infractores_no_registrados;
        return `${inf.nombre || ''} ${inf.apellidoPaterno || ''} ${inf.apellidoMaterno || ''}`.trim();
      }
      return null;
    }
    
    if (typeof infraccion.contribuyentes === 'object' && infraccion.contribuyentes !== null) {
      const contrib = infraccion.contribuyentes;
      return `${contrib.nombre || ''} ${contrib.apellidoPaterno || ''} ${contrib.apellidoMaterno || ''}`.trim();
    }
    return null;
  };

  const nombreInfractor = getNombreContribuyente();
  const estadoNombre = getEstadoNombre();
  const tipoInfraccionNombre = getTipoInfraccionNombre();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{infraccion.folio}</span>
            <Badge variant={estadoNombre.toLowerCase().includes('pendiente') ? 'destructive' : 'default'}>
              {estadoNombre}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 mt-4">
          {/* FECHA Y HORA */}
          <div>
            <p className="text-sm font-medium text-muted-foreground">Fecha y Hora</p>
            <p className="text-lg">
              {format(new Date(infraccion.fechaHora), 'dd MMMM yyyy, HH:mm', { locale: es })}
            </p>
          </div>

          {/* TIPO Y MONTO */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Tipo de Infracción</p>
              <p className="text-lg font-semibold">{tipoInfraccionNombre}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Monto</p>
              <p className="text-lg font-bold text-green-600">${monto.toLocaleString('es-MX')}</p>
            </div>
          </div>

          {/* OFICIAL */}
          <div>
            <p className="text-sm font-medium text-muted-foreground">Oficial</p>
            <p className="text-lg">{infraccion.oficialNombre}</p>
          </div>

          {/* DIRECCIÓN */}
          <div>
            <p className="text-sm font-medium text-muted-foreground">Dirección</p>
            <p className="text-lg">{infraccion.direccion}</p>
          </div>

          {/* INFRACTOR */}
          {nombreInfractor && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">Infractor</p>
              <p className="text-lg">{nombreInfractor}</p>
            </div>
          )}

          {/* FOLIO BOLETA */}
          {infraccion.folioBoleta && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">Folio de Boleta</p>
              <p className="text-lg font-mono">{infraccion.folioBoleta}</p>
            </div>
          )}

          {/* OBSERVACIONES */}
          {infraccion.observacionesGenerales && (
            <div>
              <p className="text-sm font-medium text-muted-foreground">Observaciones</p>
              <p className="text-lg italic text-muted-foreground bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                {infraccion.observacionesGenerales}
              </p>
            </div>
          )}

          {/* ID INTERNO */}
          <div className="text-xs text-muted-foreground border-t pt-3">
            ID: {infraccion.idInfraccion}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}