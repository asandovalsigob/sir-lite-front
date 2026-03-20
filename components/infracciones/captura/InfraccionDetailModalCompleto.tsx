"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  AlertCircle, 
  Loader, 
  Calendar, 
  FileText, 
  MapPin, 
  User, 
  Shield, 
  Car, 
  CreditCard, 
  Clock, 
  Badge as BadgeIcon,
  TestTube,
  AlertTriangle,
  Hash,
  Building,
  Navigation,
  CheckCircle
} from "lucide-react";
import { getInfraccionById } from "@/actions/infraccionesActions";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface InfraccionDetailModalCompletoProps {
  infraccionId?: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InfraccionDetailModalCompleto({ 
  infraccionId, 
  open, 
  onOpenChange 
}: InfraccionDetailModalCompletoProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [infraccion, setInfraccion] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !infraccionId) {
      return;
    }

    const loadInfraccion = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getInfraccionById(Number(infraccionId));
        if (data) {
          setInfraccion(data);
        } else {
          setError("No se pudo cargar la información de la infracción");
        }
      } catch (err) {
        console.error("Error loading infraccion:", err);
        setError("Error al cargar la información");
      } finally {
        setLoading(false);
      }
    };

    loadInfraccion();
  }, [infraccionId, open]);

  if (!open) return null;

  const formatDate = (date: string | Date | undefined) => {
    if (!date) return "—";
    return new Date(date).toLocaleString("es-MX", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (value: number | string | null | undefined) => {
    if (value === null || value === undefined || value === "") return "—";
    const num = typeof value === "string" ? parseFloat(value) : value;
    if (isNaN(num)) return "—";
    return `$${num.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatLocation = (data: Record<string, unknown>) => {
    const parts: string[] = [];
    if (data?.calle) parts.push(String(data.calle));
    if (data?.numeroExterior) parts.push(`No. ${String(data.numeroExterior)}`);
    if (data?.colonia) parts.push(String(data.colonia));
    if (data?.codigoPostal) parts.push(String(data.codigoPostal));
    if (data?.municipio) parts.push(String(data.municipio));
    if (data?.estado) parts.push(String(data.estado));
    return parts.join(", ") || "—";
  };

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>Detalle de Infracción</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center py-12">
            <Loader className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (error || !infraccion) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>Detalle de Infracción</DialogTitle>
          </DialogHeader>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error || "No se pudo cargar la información de la infracción"}
            </AlertDescription>
          </Alert>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

    // Extraer datos de relaciones anidadas - adaptado para nueva estructura
  const direccion = infraccion?.direcciones_infracciones || {};
  const oficial = infraccion?.oficiales || {};
  const patrulla = infraccion?.patrullas || {};
  const vehiculo = infraccion?.vehiculos_infraccion || {};
  
  // Usar directamente los campos que vienen en la nueva estructura
  const tipoInfraccion = infraccion?.tipos_infraccion || {};
  const contribuyente = infraccion?.contribuyentes || {};
  const infractorNoReg = infraccion?.infractores_no_registrados || {};
  const estadoAdeudo = infraccion?.estados_adeudo || {};

  // Infractor (puede ser contribuyente o infractor no registrado)
  const infractorNombre = (contribuyente?.nombre || infractorNoReg?.nombre || "—") as string;
  const infractorApellidos = 
    ((contribuyente?.apellidoPaterno || infractorNoReg?.apellidoPaterno || "") as string) + 
    " " + 
    ((contribuyente?.apellidoMaterno || infractorNoReg?.apellidoMaterno || "") as string);
  const infractorCompleto = infractorApellidos.trim() ? 
    `${infractorNombre} ${infractorApellidos}`.trim() : 
    infractorNombre;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-accent" />
              <span>Detalle de Infracción</span>
            </div>
            <div className="text-sm font-normal text-muted-foreground flex items-center gap-3 mr-3">
              <div className="flex items-center gap-1">
                <Hash className="h-4 w-4" />
                <span>Folio: <span className="font-semibold text-foreground">{infraccion.folio}</span></span>
              </div>
              {infraccion.folioBoleta && (
                <div className="flex items-center gap-1">
                  <BadgeIcon className="h-4 w-4" />
                  <span>Boleta: <span className="font-semibold text-foreground">{infraccion.folioBoleta}</span></span>
                </div>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="general" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              General
            </TabsTrigger>
            <TabsTrigger value="ubicacion" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Ubicación
            </TabsTrigger>
            <TabsTrigger value="personal" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Personal
            </TabsTrigger>
            <TabsTrigger value="montos" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Montos
            </TabsTrigger>
          </TabsList>

          {/* =============== TAB: GENERAL ==================== */}
          <TabsContent value="general" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5 text-accent" />
                  Información General
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-6">
                  <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <Calendar className="h-5 w-5 text-accent mt-1" />
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Fecha y Hora</p>
                      <p className="font-medium">{formatDate(infraccion.fechaHora)}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <AlertTriangle className="h-5 w-5 text-accent mt-1" />
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Tipo de Infracción</p>
                      <p className="font-medium">{tipoInfraccion?.nombre || "—"}</p>
                      {tipoInfraccion?.codigo && (
                        <p className="text-xs text-muted-foreground">Código: {tipoInfraccion.codigo}</p>
                      )}
                      {tipoInfraccion?.descripcion && (
                        <p className="text-xs text-muted-foreground">{tipoInfraccion.descripcion}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-accent mt-1" />
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Estado de Adeudo</p>
                      <div>
                        <Badge variant={estadoAdeudo?.nombre === "Pagada" ? "default" : "secondary"}>
                          {estadoAdeudo?.nombre || "—"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <Building className="h-5 w-5 text-accent mt-1" />
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Canal de Registro</p>
                      <p className="font-medium">{infraccion.canalRegistro?.nombre || "Web"}</p>
                    </div>
                  </div>
                </div>

                {infraccion.observacionesGenerales && (
                  <div className="border-l-4 border-accent bg-accent/10 dark:bg-accent/20 p-4 rounded-lg">
                    <div className="flex items-start gap-2">
                      <FileText className="h-4 w-4 text-accent mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Observaciones Generales</p>
                        <p className="font-medium text-sm">{infraccion.observacionesGenerales}</p>
                      </div>
                    </div>
                  </div>
                )}

                {infraccion.observacionesInfraccion && (
                  <div className="border-l-4 border-accent bg-accent/10 dark:bg-accent/20 p-4 rounded-lg">
                    <div className="flex items-start gap-2">
                      <FileText className="h-4 w-4 text-accent mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Observaciones de Infracción</p>
                        <p className="font-medium text-sm">{infraccion.observacionesInfraccion}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Información sobre prueba de alcoholemia */}
                {(infraccion.pruebaAlcoholemia !== null && infraccion.pruebaAlcoholemia !== undefined) && (
                  <div className="border-l-4 border-accent bg-accent/10 dark:bg-accent/20 p-4 rounded-lg">
                    <div className="flex items-start gap-2">
                      <TestTube className="h-4 w-4 text-accent mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Prueba de Alcoholemia</p>
                        <p className="font-medium">
                          {infraccion.pruebaAlcoholemia ? "Realizada" : "No realizada"}
                        </p>
                        {infraccion.resultadoPruebaAlcoholemia && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Resultado: {infraccion.resultadoPruebaAlcoholemia}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {infraccion.tieneMalComportamiento && (
                  <div className="border-l-4 border-accent bg-accent/10 dark:bg-accent/20 p-4 rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-accent mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Mal Comportamiento</p>
                        <p className="font-medium">{infraccion.motivoMalComportamiento || "Registrado"}</p>
                        {infraccion.fechaMalComportamiento && (
                          <div className="flex items-center gap-1 mt-1">
                            <Clock className="h-3 w-3 text-muted-foreground" />
                            <p className="text-xs text-muted-foreground">
                              {formatDate(infraccion.fechaMalComportamiento)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* =============== TAB: UBICACIÓN ==================== */}
          <TabsContent value="ubicacion" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-accent" />
                  Ubicación de la Infracción
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Dirección Completa</p>
                  <p className="font-medium">{formatLocation(direccion)}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {direccion?.calle && (
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Calle</p>
                      <p className="font-medium">{direccion.calle}</p>
                    </div>
                  )}
                  {direccion?.numeroExterior && (
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Número Exterior</p>
                      <p className="font-medium">{direccion.numeroExterior}</p>
                    </div>
                  )}
                  {direccion?.colonia && (
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Colonia</p>
                      <p className="font-medium">{direccion.colonia}</p>
                    </div>
                  )}
                  {direccion?.codigoPostal && (
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Código Postal</p>
                      <p className="font-medium">{direccion.codigoPostal}</p>
                    </div>
                  )}
                  {direccion?.municipio && (
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Municipio</p>
                      <p className="font-medium">{direccion.municipio}</p>
                    </div>
                  )}
                  {direccion?.estado && (
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Estado</p>
                      <p className="font-medium">{direccion.estado}</p>
                    </div>
                  )}
                </div>

                {(direccion?.entreCalle1 || direccion?.entreCalle2) && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Entre Calles</p>
                    <p className="font-medium">
                      {direccion.entreCalle1}
                      {direccion.entreCalle1 && direccion.entreCalle2 ? " y " : ""}
                      {direccion.entreCalle2}
                    </p>
                  </div>
                )}

                {direccion?.referencias && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Referencias</p>
                    <p className="font-medium text-sm">{direccion.referencias}</p>
                  </div>
                )}

                {(direccion?.latitud || direccion?.longitud) && (
                  <div className="border-t pt-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Navigation className="h-4 w-4 text-blue-600" />
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Coordenadas</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm font-mono text-muted-foreground bg-gray-50 dark:bg-gray-900 p-3 rounded">
                      <div>Latitud: {direccion.latitud || "—"}</div>
                      <div>Longitud: {direccion.longitud || "—"}</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* =============== TAB: PERSONAL ==================== */}
          <TabsContent value="personal" className="space-y-4">
            {/* Infractor */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-5 w-5 text-accent" />
                  Infractor / Contribuyente
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Nombre Completo</p>
                    <p className="font-medium">{infractorCompleto}</p>
                  </div>
                  {(contribuyente?.curp || infractorNoReg?.curp) && (
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">CURP</p>
                      <p className="font-medium">{contribuyente?.curp || infractorNoReg?.curp}</p>
                    </div>
                  )}
                  {(contribuyente?.rfc || infractorNoReg?.rfc) && (
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">RFC</p>
                      <p className="font-medium">{contribuyente?.rfc || infractorNoReg?.rfc}</p>
                    </div>
                  )}
                  {(infractorNoReg?.telefono) && (
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Teléfono</p>
                      <p className="font-medium">{infractorNoReg.telefono}</p>
                    </div>
                  )}
                  {(infractorNoReg?.email) && (
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Correo</p>
                      <p className="font-medium text-sm">{infractorNoReg.email}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Oficial */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Shield className="h-5 w-5 text-accent" />
                  Oficial
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Nombre</p>
                    <p className="font-medium">
                      {oficial?.nombre || "—"} {oficial?.apellidoPaterno || ""} {oficial?.apellidoMaterno || ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Número de Placa</p>
                    <p className="font-medium">{oficial?.numeroOficial || oficial?.numeroPlaca || "—"}</p>
                  </div>
                  {oficial?.rango && (
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Rango</p>
                      <p className="font-medium">{oficial.rango}</p>
                    </div>
                  )}
                  {oficial?.zona && (
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Zona</p>
                      <p className="font-medium">{oficial.zona}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Patrulla */}
            {patrulla && Object.keys(patrulla).length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Car className="h-5 w-5 text-accent" />
                    Patrulla
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-6">
                    {patrulla?.numeroEconomico && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Número Económico</p>
                        <p className="font-medium">{patrulla.numeroEconomico}</p>
                      </div>
                    )}
                    {patrulla?.placas && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Placas</p>
                        <p className="font-medium">{patrulla.placas}</p>
                      </div>
                    )}
                    {patrulla?.marca && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Marca</p>
                        <p className="font-medium">{patrulla.marca}</p>
                      </div>
                    )}
                    {patrulla?.modelo && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Modelo</p>
                        <p className="font-medium">{patrulla.modelo}</p>
                      </div>
                    )}
                    {patrulla?.anio && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Año</p>
                        <p className="font-medium">{patrulla.anio}</p>
                      </div>
                    )}
                    {patrulla?.zona && (
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Zona</p>
                        <p className="font-medium">{patrulla.zona}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : null}

            {/* Vehículo Infraccionado */}
            {(vehiculo && Object.keys(vehiculo).length > 0) || tipoInfraccion?.requiereVehiculo ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Car className="h-5 w-5 text-orange-600" />
                    <span>Vehículo Infraccionado</span>
                    {tipoInfraccion?.requiereVehiculo && (
                      <span className="text-xs font-normal text-muted-foreground ml-2">(Requerido)</span>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {vehiculo && Object.keys(vehiculo).length > 0 ? (
                    <div className="grid grid-cols-2 gap-6">
                      {vehiculo?.placaCapturada && (
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">Placas</p>
                          <p className="font-medium">{vehiculo.placaCapturada}</p>
                        </div>
                      )}
                      {vehiculo?.marcaCapturada && (
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">Marca</p>
                          <p className="font-medium">{vehiculo.marcaCapturada}</p>
                        </div>
                      )}
                      {vehiculo?.submarcaCapturada && (
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">Submarca</p>
                          <p className="font-medium">{vehiculo.submarcaCapturada}</p>
                        </div>
                      )}
                      {vehiculo?.modeloCapturado && (
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">Modelo</p>
                          <p className="font-medium">{vehiculo.modeloCapturado}</p>
                        </div>
                      )}
                      {vehiculo?.anioCapturado && (
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">Año</p>
                          <p className="font-medium">{vehiculo.anioCapturado}</p>
                        </div>
                      )}
                      {vehiculo?.colorCapturado && (
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">Color</p>
                          <p className="font-medium">{vehiculo.colorCapturado}</p>
                        </div>
                      )}
                      {vehiculo?.tipoVehiculoCapturado && (
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">Tipo de Vehículo</p>
                          <p className="font-medium">{vehiculo.tipoVehiculoCapturado}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-muted-foreground">
                      <Car className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                      <p>No hay información de vehículo registrada</p>
                      {tipoInfraccion?.requiereVehiculo && (
                        <div className="flex items-center justify-center gap-1 mt-2">
                          <AlertTriangle className="h-4 w-4 text-yellow-600" />
                          <p className="text-xs text-yellow-600 dark:text-yellow-400">
                            Este tipo de infracción requiere información del vehículo
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : null}
          </TabsContent>

          {/* =============== TAB: MONTOS ==================== */}
          <TabsContent value="montos" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-accent" />
                  Información de Montos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-6">
                  <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Monto de la Infracción</p>
                    <p className="font-mono font-bold text-lg">{formatCurrency(infraccion.montoInfraccion)}</p>
                    {infraccion.montoInfraccion === null && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {estadoAdeudo?.nombre === "Pagado" ? "Ya pagada" : "Pendiente de cálculo"}
                      </p>
                    )}
                  </div>
                  {infraccion.montoConDescuento && (
                    <div className="bg-green-50 dark:bg-green-950 p-4 rounded">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Monto con Descuento</p>
                      <p className="font-mono font-bold text-lg">{formatCurrency(infraccion.montoConDescuento)}</p>
                    </div>
                  )}
                  {tipoInfraccion?.umas && (
                    <div className="bg-gray-50 dark:bg-gray-950 p-4 rounded">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">UMAs Base</p>
                      <p className="font-mono font-bold text-lg">{tipoInfraccion.umas}</p>
                    </div>
                  )}
                </div>

                {/* Información adicional del estado */}
                {estadoAdeudo?.nombre && (
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Estado del Adeudo</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant={estadoAdeudo.nombre === "Pagado" ? "default" : "secondary"}>
                            {estadoAdeudo.nombre}
                          </Badge>
                          {estadoAdeudo.nombre === "Pagado" && (
                            <span className="text-xs text-green-600 dark:text-green-400">✓ Liquidado</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {infraccion.conceptos && infraccion.conceptos.length > 0 && (
                  <div className="border-t pt-4">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide mb-3">Conceptos Aplicados</p>
                    <div className="space-y-2">
                      {(infraccion.conceptos as unknown[]).map((concepto: unknown, idx: number) => {
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        const c = concepto as any;
                        return (
                          <div key={idx} className="bg-gray-50 dark:bg-gray-900 p-3 rounded text-sm">
                            <p className="font-medium">{c.nombre || c.idConcepto || `Concepto ${idx + 1}`}</p>
                            {c.umaAplicada && (
                              <p className="text-muted-foreground text-xs">UMA Aplicada: {c.umaAplicada}</p>
                            )}
                            {c.observaciones && (
                              <p className="text-muted-foreground text-xs mt-1">{c.observaciones}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default InfraccionDetailModalCompleto;
