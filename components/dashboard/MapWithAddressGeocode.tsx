'use client';

import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.heat';

// Fix para íconos - usar type assertion en lugar de any
declare global {
  interface Window {
    L: typeof L & {
      heatLayer: (latlngs: [number, number, number][], options?: HeatLayerOptions) => L.Layer;
    };
  }
}

interface HeatLayerOptions {
  radius?: number;
  blur?: number;
  maxZoom?: number;
  minOpacity?: number;
  gradient?: { [key: string]: string };
}

// Eliminar la propiedad de forma type-safe
if (L.Icon.Default.prototype.hasOwnProperty('_getIconUrl')) {
  delete (L.Icon.Default.prototype as { _getIconUrl?: unknown })._getIconUrl;
}

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface Direccion {
  calle: string;
  numeroExterior: string;
  colonia: string;
  municipio: string;
  estado: string;
  codigoPostal: string;
}

interface Infraccion {
  id: string | number;
  folio: string;
  fecha: string;
  monto: number;
  direccion: Direccion;
  tipo: string;
}

interface Ubicacion {
  id: string | number;
  folio: string;
  fecha: string;
  monto: number;
  direccion: Direccion;
  tipo: string;
  lat: number;
  lng: number;
  query: string;
}

// Tipo para la función heatLayer
type HeatLayerFunction = (latlngs: [number, number, number][], options?: HeatLayerOptions) => L.Layer;

// === COMPONENTE INTERNO PARA USAR useMap ===
function HeatmapLayer({ ubicaciones }: { ubicaciones: Ubicacion[] }) {
  const map = useMap();
  const heatLayerRef = useRef<L.Layer | null>(null);

  useEffect(() => {
    if (ubicaciones.length === 0) return;

    // Limpiar capa anterior
    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
    }

    const heatPoints = ubicaciones.map(u => [u.lat, u.lng, 1] as [number, number, number]);

    // Usar type assertion específico para heatLayer
    const heatLayerFunction = (L as unknown as { heatLayer: HeatLayerFunction }).heatLayer;
    
    const heatLayer = heatLayerFunction(heatPoints, {
      radius: 25,
      blur: 15,
      maxZoom: 17,
      minOpacity: 0.3,
      gradient: {
        0.0: '#00ff00',
        0.4: '#ffff00',
        0.7: '#ff8800',
        1.0: '#ff0000'
      }
    }).addTo(map);

    heatLayerRef.current = heatLayer;

    // Centrar mapa
    const bounds = L.latLngBounds(ubicaciones.map(u => [u.lat, u.lng]));
    map.fitBounds(bounds, { padding: [20, 20] });

    return () => {
      if (heatLayerRef.current) {
        map.removeLayer(heatLayerRef.current);
      }
    };
  }, [map, ubicaciones]);

  return null;
}

// === PROPS CON height ===
interface MapWithAddressGeocodeProps {
  infracciones: Infraccion[];
  height?: string;
}

export default function MapWithAddressGeocode({ 
  infracciones, 
  height = '100%'
}: MapWithAddressGeocodeProps) {
  const [ubicaciones, setUbicaciones] = useState<Ubicacion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const geocodeAll = async () => {
      const resultados: Ubicacion[] = [];

      for (const inf of infracciones) {
        const dir = inf.direccion;

        const queries = [
          `${dir.calle} ${dir.numeroExterior}, ${dir.colonia}, ${dir.municipio}, ${dir.estado}, México`,
          `${dir.calle} ${dir.numeroExterior}, ${dir.municipio}, ${dir.estado}, México`,
          `${dir.calle}, ${dir.municipio}, ${dir.estado}, México`,
          `${dir.municipio}, ${dir.estado}, México`,
        ];

        let encontrado = false;
        for (const query of queries) {
          if (encontrado) break;

          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1&countrycodes=mx`,
              {
                headers: { 'User-Agent': 'SIR-Lite-Oaxaca/1.0' }
              }
            );

            if (!res.ok) continue;

            const data = await res.json();
            if (data && data[0]) {
              resultados.push({
                ...inf,
                lat: parseFloat(data[0].lat),
                lng: parseFloat(data[0].lon),
                query
              });
              encontrado = true;
            }
          } catch (err) {
            console.error("Error en Nominatim:", err);
          }
        }

        // FALLBACK
        if (!encontrado) {
          resultados.push({
            ...inf,
            lat: 17.0732,
            lng: -96.7266,
            query: "Centro de Oaxaca (fallback)"
          });
        }
      }

      setUbicaciones(resultados);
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
      <div style={{ height }} className="flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-800">
        <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mb-2"></div>
        <p className="text-sm text-muted-foreground">Buscando ubicaciones...</p>
      </div>
    );
  }

  if (ubicaciones.length === 0) {
    return (
      <div style={{ height }} className="flex items-center justify-center bg-gray-50 dark:bg-gray-800 text-muted-foreground">
        <p className="text-sm">No se encontraron ubicaciones</p>
      </div>
    );
  }

  const center: [number, number] = [17.0732, -96.7266];

  return (
    <div style={{ height, width: '100%' }}>
      <MapContainer
        center={center}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
        className="rounded-lg"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <HeatmapLayer ubicaciones={ubicaciones} />
      </MapContainer>
    </div>
  );
}