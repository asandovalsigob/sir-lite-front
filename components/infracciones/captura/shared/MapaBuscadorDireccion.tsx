"use client";

import dynamic from "next/dynamic";
import { ComponentType } from "react";
import { DireccionInfraccion } from "@/interfaces/infraccionInterfaces";

interface MapaBuscadorDireccionProps {
    direccion?: Partial<DireccionInfraccion>;
    onDireccionChange: (direccion: Partial<DireccionInfraccion>) => void;
    onClose: () => void;
}

// Importar el componente real de forma lazy con ssr: false
const MapaBuscadorDireccionContent = dynamic(
    () => import("./MapaBuscadorDireccionContent").then(mod => ({ default: mod.MapaBuscadorDireccionContent })),
    {
        ssr: false,
        loading: () => (
            <div className="flex items-center justify-center p-8">
                <div className="text-center">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
                    <p className="text-sm text-muted-foreground">Cargando mapa...</p>
                </div>
            </div>
        ),
    }
) as ComponentType<MapaBuscadorDireccionProps>;

export function MapaBuscadorDireccion(props: MapaBuscadorDireccionProps) {
    return <MapaBuscadorDireccionContent {...props} />;
}