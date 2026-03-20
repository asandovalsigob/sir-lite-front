'use client';

import { useEffect, useState, useMemo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

interface TopColonia {
  colonia: string;
  total: number;
}

interface EstadisticasColonias {
  topColonias?: TopColonia[];
  total?: number;
  porcentajeConCoordenadas?: number;
  sinCoordenadas?: number;
}

interface UbicacionColonia {
  colonia: string;
  total: number;
  lat: number;
  lng: number;
}

export default function MapColoniasStats({ estadisticas }: { estadisticas: EstadisticasColonias }) {
  const [ubicaciones, setUbicaciones] = useState<UbicacionColonia[]>([]);
  
  // Mover topColonias dentro de useMemo para evitar el warning de useEffect
  const topColonias = useMemo(() => 
    estadisticas.topColonias || []
  , [estadisticas.topColonias]);

  useEffect(() => {
    const geocodeColonias = async () => {
      const resultados = await Promise.all(
        topColonias.slice(0, 5).map(async (item): Promise<UbicacionColonia | null> => {
          const query = `${item.colonia}, Oaxaca, México`;
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
              { headers: { 'User-Agent': 'SIR-Lite/1.0' } }
            );
            const data = await res.json();
            if (data[0]) {
              return {
                colonia: item.colonia,
                total: item.total,
                lat: parseFloat(data[0].lat),
                lng: parseFloat(data[0].lon)
              };
            }
          } catch (error) {
            console.error(`Error geocoding ${item.colonia}:`, error);
          }
          return null;
        })
      );
      
      // Filtrar resultados nulos y asegurar el tipo
      const ubicacionesValidas = resultados.filter((ubicacion): ubicacion is UbicacionColonia => 
        ubicacion !== null
      );
      setUbicaciones(ubicacionesValidas);
    };

    if (topColonias.length > 0) {
      geocodeColonias();
    }
  }, [topColonias]); // Solo depende de topColonias (que es memoizado)

  if (ubicaciones.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        <p className="text-sm">
          {topColonias.length === 0 
            ? 'No hay datos de colonias' 
            : 'Cargando estadísticas...'
          }
        </p>
      </div>
    );
  }

  const max = Math.max(...ubicaciones.map(u => u.total));
  const center: [number, number] = [17.0732, -96.7266];

  return (
    <MapContainer center={center} zoom={11} className="h-full w-full">
      <TileLayer 
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" 
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {ubicaciones.map((u) => {
        const radius = 15 + (u.total / max) * 40;
        return (
          <CircleMarker
            key={u.colonia}
            center={[u.lat, u.lng]}
            radius={radius}
            fillColor="#3b82f6"
            color="#1e40af"
            weight={2}
            opacity={0.8}
            fillOpacity={0.6}
          >
            <Popup>
              <div className="text-center min-w-[120px]">
                <p className="font-bold text-primary text-sm">{u.colonia}</p>
                <p className="text-2xl font-bold text-gray-800">{u.total}</p>
                <p className="text-xs text-muted-foreground">infracciones</p>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}