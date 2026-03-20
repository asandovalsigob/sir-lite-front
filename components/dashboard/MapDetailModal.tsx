'use client';

import { X } from 'lucide-react';
import dynamic from 'next/dynamic';

// Definir la interfaz para las infracciones del mapa
interface DireccionMapa {
  calle: string;
  numeroExterior: string;
  colonia: string;
  municipio: string;
  estado: string;
  codigoPostal: string;
}

interface InfraccionMapa {
  id: string | number;
  folio: string;
  fecha: string;
  monto: number;
  direccion: DireccionMapa;
  tipo: string;
}

const MapWithAddressGeocode = dynamic(() => import('./MapWithAddressGeocode'), { ssr: false });

interface MapDetailModalProps {
  infracciones: InfraccionMapa[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function MapDetailModal({
  infracciones,
  open,
  onOpenChange,
}: MapDetailModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div 
        className="relative w-full h-full max-w-none max-h-none bg-white dark:bg-gray-900 rounded-xl overflow-hidden shadow-2xl"
        style={{
          width: '98vw',
          height: '90vh',
        }}
      >
        {/* HEADER */}
        <div className="absolute top-0 left-0 right-0 z-10 p-4 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h3 className="text-lg font-bold text-center flex-1">
            Últimas Infracciones - Mapa Completo
          </h3>
          <button
            onClick={() => onOpenChange(false)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* MAPA */}
        <div className="h-full pt-16">
          <MapWithAddressGeocode infracciones={infracciones} height="100%" />
        </div>
      </div>
    </div>
  );
}