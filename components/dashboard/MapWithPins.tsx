'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Direccion {
  calle: string;
  numeroExterior: string;
  colonia: string;
  municipio: string;
  estado: string;
  codigoPostal: string;
}

interface Infraccion {
  id: string;
  folio: string;
  fecha: string;
  monto: number;
  direccion: Direccion;
  tipo: string;
}

interface UbicacionConCoordenadas extends Infraccion {
  lat: number;
  lng: number;
  address: string;
}

export default function MapWithAddressGeocode({ infracciones }: { infracciones: Infraccion[] }) {
  const [ubicaciones, setUbicaciones] = useState<UbicacionConCoordenadas[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fix íconos - forma type-safe
    if (Icon.Default.prototype.hasOwnProperty('_getIconUrl')) {
      delete (Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;
    }
    
    Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });
  }, []);

  useEffect(() => {
    const geocodeAll = async () => {
      const resultados = await Promise.all(
        infracciones.map(async (inf): Promise<UbicacionConCoordenadas | null> => {
          const dir = inf.direccion;
          const query = `${dir.calle} ${dir.numeroExterior}, ${dir.colonia}, ${dir.municipio}, ${dir.estado}, México`;
          
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
              { headers: { 'User-Agent': 'SIR-Lite-Oaxaca/1.0' } }
            );
            const data = await res.json();
            if (data[0]) {
              return {
                ...inf,
                lat: parseFloat(data[0].lat),
                lng: parseFloat(data[0].lon),
                address: query
              };
            }
          } catch (err) {
            console.error("Error geocodificando:", query, err);
          }
          return null;
        })
      );
      
      // Filtrar resultados nulos con type guard
      const ubicacionesValidas = resultados.filter((ubicacion): ubicacion is UbicacionConCoordenadas => 
        ubicacion !== null
      );
      
      setUbicaciones(ubicacionesValidas);
      setLoading(false);
    };

    if (infracciones.length > 0) {
      geocodeAll();
    } else {
      setLoading(false);
    }
  }, [infracciones]);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <p className="text-sm text-muted-foreground">Buscando ubicaciones...</p>
      </div>
    );
  }

  if (ubicaciones.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <p className="text-sm text-muted-foreground">No se encontraron ubicaciones</p>
      </div>
    );
  }

  const center: [number, number] = [ubicaciones[0].lat, ubicaciones[0].lng];

  return (
    <MapContainer center={center} zoom={14} className="h-full w-full">
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {ubicaciones.map((inf) => (
        <Marker key={inf.id} position={[inf.lat, inf.lng]}>
          <Popup>
            <div className="text-xs space-y-1 min-w-[200px]">
              <p className="font-bold text-sm">{inf.folio}</p>
              <p className="text-muted-foreground text-xs">{inf.address}</p>
              <p className="font-medium text-green-600">${inf.monto.toLocaleString('es-MX')}</p>
              <p className="text-xs capitalize">{inf.tipo}</p>
              <p className="text-xs text-gray-500">
                {new Date(inf.fecha).toLocaleDateString('es-MX')}
              </p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}