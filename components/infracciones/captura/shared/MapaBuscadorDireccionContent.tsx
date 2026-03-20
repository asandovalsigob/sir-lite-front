"use client";

import { useRef, useState, useEffect } from "react";
// Leaflet styles are required for correct rendering of the map and markers
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, useMapEvents, Circle } from "react-leaflet";
import { LatLng } from "leaflet";
import * as L from "leaflet";
import { Search, MapPin, Crosshair } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { DireccionInfraccion } from "@/interfaces/infraccionInterfaces";

// Variable para rastrear si ya se inicializó Leaflet
let leafletInitialized = false;

function initializeLeaflet() {
    if (leafletInitialized || typeof window === "undefined") return;
    
    try {
        L.Icon.Default.mergeOptions({
            iconRetinaUrl: "/leaflet/images/marker-icon-2x.png",
            iconUrl: "/leaflet/images/marker-icon.png",
            shadowUrl: "/leaflet/images/marker-shadow.png",
        });
        leafletInitialized = true;
    } catch (error) {
        console.warn("Error initializing Leaflet icons:", error);
    }
}

// Icono personalizado
const getMarkerIcon = () => {
    return L.icon({
        iconUrl: "/leaflet/images/marker-icon.png",
        iconRetinaUrl: "/leaflet/images/marker-icon-2x.png",
        shadowUrl: "/leaflet/images/marker-shadow.png",
        iconSize: [32, 48],
        iconAnchor: [16, 48],
        popupAnchor: [1, -34],
        shadowSize: [48, 48],
    });
};

interface MapaBuscadorDireccionProps {
    direccion?: Partial<DireccionInfraccion>;
    onDireccionChange: (direccion: Partial<DireccionInfraccion>) => void;
    onClose: () => void;
}

function MapClickHandler({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
    useMapEvents({
        click: (e) => {
            onLocationSelect(e.latlng.lat, e.latlng.lng);
        },
    });

    return null;
}

interface SearchResult {
    lat: string;
    lon: string;
    display_name: string;
    address?: { [key: string]: string | undefined };
}

export function MapaBuscadorDireccionContent({ direccion, onDireccionChange, onClose }: MapaBuscadorDireccionProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [selectedPosition, setSelectedPosition] = useState<LatLng | null>(
        direccion?.latitud && direccion?.longitud ? new LatLng(direccion.latitud, direccion.longitud) : null
    );
    const [isLoadingAddress, setIsLoadingAddress] = useState(false);
    const [showClickFeedback, setShowClickFeedback] = useState<{ lat: number; lng: number } | null>(null);
    const [selectedAddressText, setSelectedAddressText] = useState<string>("");
    const mapRef = useRef<L.Map | null>(null);

    // Inicializar Leaflet solo en el cliente
    useEffect(() => {
        initializeLeaflet();
    }, []);

    const defaultCenter: [number, number] = [19.4326, -99.1332];
    const mapCenter: [number, number] = selectedPosition ? [selectedPosition.lat, selectedPosition.lng] : defaultCenter;

    const buscarDirecciones = async (query: string) => {
        if (!query.trim()) return;
        setIsSearching(true);
        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=8&countrycodes=mx&addressdetails=1`
            );
            const results: SearchResult[] = await res.json();
            setSearchResults(results);
        } catch (err) {
            console.error("Error buscar direcciones", err);
            setSearchResults([]);
        } finally {
            setIsSearching(false);
        }
    };

    const obtenerDireccionDesdeCoordenadas = async (lat: number, lng: number) => {
        setIsLoadingAddress(true);
        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`);
            const result = await res.json();
            if (result && result.address) {
                const direccionCompleta: Partial<DireccionInfraccion> = {
                    latitud: lat,
                    longitud: lng,
                    calle: result.address.road || result.address.pedestrian || "",
                    numeroExterior: result.address.house_number || "",
                    colonia: result.address.neighbourhood || result.address.suburb || "",
                    municipio: result.address.city || result.address.town || result.address.municipality || "",
                    estado: result.address.state || "",
                    codigoPostal: result.address.postcode || "",
                    referencias: result.display_name || "",
                };

                const parts = [];
                if (direccionCompleta.calle) parts.push(direccionCompleta.calle + (direccionCompleta.numeroExterior ? ` #${direccionCompleta.numeroExterior}` : ""));
                if (direccionCompleta.colonia) parts.push(direccionCompleta.colonia);
                if (direccionCompleta.municipio) parts.push(direccionCompleta.municipio);
                if (direccionCompleta.estado) parts.push(direccionCompleta.estado);
                if (direccionCompleta.codigoPostal) parts.push(direccionCompleta.codigoPostal);
                const formatted = parts.join(", ") || direccionCompleta.referencias || "";
                setSelectedAddressText(formatted);

                onDireccionChange(direccionCompleta);
            }
        } catch (err) {
            console.error("Error al obtener dirección:", err);
        } finally {
            setIsLoadingAddress(false);
        }
    };

    const handleMapClick = (lat: number, lng: number) => {
        const newPos = new LatLng(lat, lng);
        setSelectedPosition(newPos);
        setShowClickFeedback({ lat, lng });
        setTimeout(() => setShowClickFeedback(null), 700);
        const coordText = `Coordenadas: ${lat.toFixed(6)}, ${lng.toFixed(6)}`;
        setSelectedAddressText(coordText);
        if (mapRef.current) {
            try {
                mapRef.current.setView([lat, lng], 18);
                setTimeout(() => mapRef.current?.invalidateSize(), 150);
            } catch (e) {
                console.warn("Error setting map view", e);
            }
        }
        obtenerDireccionDesdeCoordenadas(lat, lng);
    };

    const handleSearchResultSelect = (result: SearchResult) => {
        const lat = parseFloat(result.lat);
        const lng = parseFloat(result.lon);
        const newPos = new LatLng(lat, lng);
        setSelectedPosition(newPos);
        setSearchResults([]);
        setSearchTerm("");
        mapRef.current?.setView([lat, lng], 18);
        obtenerDireccionDesdeCoordenadas(lat, lng);
        if (result.display_name) setSelectedAddressText(result.display_name);
    };

    const obtenerUbicacionActual = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const lat = pos.coords.latitude;
                    const lng = pos.coords.longitude;
                    const newPos = new LatLng(lat, lng);
                    setSelectedPosition(newPos);
                    mapRef.current?.setView([lat, lng], 18);
                    obtenerDireccionDesdeCoordenadas(lat, lng);
                },
                (err) => console.error("Geolocation error", err)
            );
        }
    };

    useEffect(() => {
        if (mapRef.current) {
            setTimeout(() => mapRef.current?.invalidateSize(), 150);
            setTimeout(() => mapRef.current?.invalidateSize(), 400);
        }
    }, []);

    useEffect(() => {
        if (direccion && direccion.latitud && direccion.longitud) {
            const parts = [];
            if (direccion.calle) parts.push(direccion.calle + (direccion.numeroExterior ? ` #${direccion.numeroExterior}` : ""));
            if (direccion.colonia) parts.push(direccion.colonia);
            if (direccion.municipio) parts.push(direccion.municipio);
            if (direccion.estado) parts.push(direccion.estado);
            if (direccion.codigoPostal) parts.push(direccion.codigoPostal);
            const formatted = parts.join(", ") || direccion.referencias || "";
            setSelectedAddressText(formatted);
        }
    }, [direccion]);

    useEffect(() => {
        if (mapRef.current) {
            setTimeout(() => mapRef.current?.invalidateSize(), 200);
        }
    }, [selectedPosition]);

    return (
        <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="w-full max-w-[95vw] lg:max-w-[1400px] h-[calc(100dvh-10rem)] flex flex-col p-0">
                <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
                    <DialogTitle className="flex items-center gap-2 text-lg">
                        <MapPin className="h-5 w-5 text-primary" />
                        Ubicación precisa de la infracción
                    </DialogTitle>
                    <div className="flex flex-row gap-4 items-center mt-2">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            <span className="text-xs">1. Haga <strong>clic en el mapa</strong> para marcar el lugar exacto.</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Search className="h-4 w-4" />
                            <span className="text-xs">2. O busque una dirección y selecciónela.</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Crosshair className="h-4 w-4" />
                            <span className="text-xs">3. Puede usar <strong>Mi Ubicación</strong> para marcar su posición actual.</span>
                        </div>
                    </div>
                </DialogHeader>

                <div className="flex flex-row gap-4 flex-1 min-h-0 p-6">
                    <div className="w-1/2 flex flex-col border rounded-lg p-4 bg-card">
                        <div className="flex items-center gap-2 mb-4">
                            <Search className="h-4 w-4 text-muted-foreground shrink-0" />
                            <Input
                                placeholder="Ingrese dirección a buscar"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && buscarDirecciones(searchTerm)}
                                className="flex-1"
                            />
                            <Button onClick={() => buscarDirecciones(searchTerm)} disabled={isSearching}>
                                {isSearching ? "..." : "Buscar"}
                            </Button>
                        </div>

                        <div className="text-xs text-muted-foreground mb-2 font-medium">
                            Resultados (seleccione para centrar en el mapa):
                        </div>
                        <div className="flex-1 overflow-y-auto space-y-2 mb-4 min-h-0">
                            {searchResults.length === 0 ? (
                                <div className="text-xs text-muted-foreground text-center py-8">
                                    No hay resultados
                                </div>
                            ) : (
                                searchResults.map((result, i) => (
                                    <div
                                        key={i}
                                        className="p-3 rounded-lg hover:bg-muted cursor-pointer border transition-colors"
                                        onClick={() => handleSearchResultSelect(result)}
                                    >
                                        <div className="text-sm font-medium line-clamp-2">{result.display_name}</div>
                                        <div className="text-xs text-muted-foreground mt-1">
                                            {result.address?.city || result.address?.town || result.address?.state || ''}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <Button variant="outline" onClick={obtenerUbicacionActual} className="w-full">
                            <Crosshair className="h-4 w-4 mr-2" />
                            Mi ubicación
                        </Button>
                    </div>

                    <div className="w-1/2 flex flex-col rounded-lg overflow-hidden border bg-card">
                        <div className="p-3 border-b bg-card flex items-center justify-between gap-3 shrink-0">
                            <div className="flex-1 min-w-0">
                                {isLoadingAddress ? (
                                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                                        <span className="animate-pulse">⏳</span>
                                        Obteniendo dirección...
                                    </div>
                                ) : selectedAddressText ? (
                                    <div>
                                        <div className="text-xs text-muted-foreground mb-1">📍 Dirección seleccionada:</div>
                                        <div className="text-sm font-medium break-words">
                                            {selectedAddressText}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-sm text-muted-foreground">
                                        Haga clic en el mapa para seleccionar una ubicación
                                    </div>
                                )}
                            </div>
                            {selectedPosition && !isLoadingAddress && selectedAddressText && (
                                <Button onClick={onClose} size="sm" className="shrink-0">
                                    <MapPin className="h-4 w-4 mr-2" />
                                    Confirmar ubicación
                                </Button>
                            )}
                        </div>

                        <div className="flex-1 relative min-h-0">
                            <MapContainer
                                center={mapCenter}
                                zoom={16}
                                style={{ height: "100%", width: "100%" }}
                                ref={(m) => {
                                    if (m) {
                                        mapRef.current = m as unknown as L.Map;
                                        setTimeout(() => mapRef.current?.invalidateSize(), 200);
                                    }
                                }}
                                className="leaflet-container"
                            >
                                <TileLayer
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    attribution='&copy; OpenStreetMap contributors'
                                />
                                <MapClickHandler onLocationSelect={handleMapClick} />
                                {selectedPosition && <Marker position={selectedPosition} icon={getMarkerIcon()} />}
                                {showClickFeedback && (
                                    <Circle
                                        center={[showClickFeedback.lat, showClickFeedback.lng]}
                                        radius={30}
                                        pathOptions={{ color: "#2563eb", fillColor: "#2563eb", fillOpacity: 0.3 }}
                                    />
                                )}
                            </MapContainer>

                            {isLoadingAddress && (
                                <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
                                    <div className="bg-white p-3 rounded-md shadow-md animate-pulse">
                                        Obteniendo dirección...
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}