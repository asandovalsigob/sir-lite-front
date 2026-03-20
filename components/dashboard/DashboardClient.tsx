'use client';

import { useState, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { MapPin, TrendingUp, Ticket, AlertCircle, Users, Shield } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useQuery } from '@tanstack/react-query';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, PieChart, Pie } from 'recharts';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import InfraccionDetailModal from './InfraccionDetailModal';
import ChartDetailModal from './ChartDetailModal';
import MapDetailModal from './MapDetailModal';
import {
  InfraccionDashboard,
  InfraccionPorHora,
  InfraccionPorTipo,
  InfraccionPorOficial,
  DashboardStatsData
} from '@/interfaces/dashboardInterfaces';
import { getDashboardStats } from '@/actions/dashboardActions';

// === IMPORTS DINÁMICOS ===
const MapWithAddressGeocode = dynamic(() => import('./MapWithAddressGeocode'), { ssr: false });
const MapColoniasStats = dynamic(() => import('./MapColoniasStats'), { ssr: false });

// === ICONOS DINÁMICOS ===
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  DollarSign: dynamic(() => import('lucide-react').then(m => m.DollarSign), { ssr: false }),
  Plus: dynamic(() => import('lucide-react').then(m => m.Plus), { ssr: false }),
  UserCog: dynamic(() => import('lucide-react').then(m => m.UserCog), { ssr: false }),
  ClipboardList: dynamic(() => import('lucide-react').then(m => m.ClipboardList), { ssr: false }),
  Shield: dynamic(() => import('lucide-react').then(m => m.Shield), { ssr: false }),
};

export const DashboardClient = () => {
  const [mapView, setMapView] = useState<'ultimas' | 'colonias'>('ultimas');
  const [selectedInfraccion, setSelectedInfraccion] = useState<InfraccionDashboard | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [horaModalOpen, setHoraModalOpen] = useState(false);
  const [tipoModalOpen, setTipoModalOpen] = useState(false);
  const [oficialModalOpen, setOficialModalOpen] = useState(false);
  const [mapModalOpen, setMapModalOpen] = useState(false);

  // Fetch dashboard data con TanStack Query
  const { data, isLoading, error } = useQuery<DashboardStatsData>({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const result = await getDashboardStats();
      if (result.error || !result.data) {
        throw new Error(result.message);
      }
      return result.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutos - los datos del dashboard no cambian tan rápido
    gcTime: 10 * 60 * 1000, // 10 minutos en cache
  });

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando estadísticas...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !data) {
    return (
      <div className="max-w-2xl mx-auto mt-8 p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-800 dark:text-red-200">
        <strong>Error:</strong> {error instanceof Error ? error.message : 'Error al cargar el dashboard'}
        <p className="text-sm mt-2">
          Verifica que el backend esté corriendo y que el endpoint <code className="bg-red-100 dark:bg-red-800 px-1 rounded">/infracciones/dashboard/stats</code> esté disponible.
        </p>
      </div>
    );
  }

  const {
    kpis,
    infraccionesPorHora = [],
    infraccionesPorDia = [],
    infraccionesPorTipo = [],
    infraccionesPorOficial = [],
    estadisticasDirecciones = { total: 0, porcentajeConCoordenadas: 0, sinCoordenadas: 0 },
    ultimasInfracciones = [],
    infraccionesParaMapa = [],
  } = data;

  const {
    infraccionesHoy = 0,
    ingresosHoy = 0,
    oficialesActivos = 0,
    totalInfraccionesHoy = 0,
  } = kpis;

  // === NORMALIZAR DATOS PARA MAPA ===
  const infraccionesParaMapaNormalizadas = infraccionesParaMapa.map(inf => {
    const dir = inf.direccion || {
      calle: null,
      numeroExterior: null,
      colonia: null,
      municipio: null,
      estado: null,
      codigoPostal: null,
      entreCalle1: null,
      entreCalle2: null,
      referencias: null,
      latitud: null,
      longitud: null,
      idDireccion: 0,
    };
    return {
      id: inf.id || 0,
      folio: inf.folio || 'SIN FOLIO',
      fecha: inf.fecha || new Date().toISOString(),
      monto: inf.monto ?? 0,
      tipo: inf.tipo || '',
      direccion: {
        calle: dir.calle || '',
        numeroExterior: dir.numeroExterior || '',
        colonia: dir.colonia || '',
        municipio: dir.municipio || '',
        estado: dir.estado || '',
        codigoPostal: dir.codigoPostal || '',
        latitud: dir.latitud || 0,
        longitud: dir.longitud || 0,
        idDireccion: dir.idDireccion || 0,
        entreCalle1: dir.entreCalle1 || null,
        entreCalle2: dir.entreCalle2 || null,
        referencias: dir.referencias || null,
      },
    };
  });

  // Formatear fechas en infraccionesPorDia para mostrar en español
  const infraccionesPorDiaFormateadas = infraccionesPorDia.map(item => ({
    date: format(new Date(item.date), 'EEE dd', { locale: es }),
    count: item.count
  }));

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <InfraccionesHoyPopover
          infraccionesHoy={infraccionesHoy}
          data={infraccionesPorHora}
          onChartClick={() => setHoraModalOpen(true)}
        />
        <KPICard
          title="Ingresos Hoy"
          value={`$${ingresosHoy.toLocaleString('es-MX')}`}
          icon="DollarSign"
          gradient="from-green-500 to-emerald-500"
        />
        <InfraccionesPorTipoCard
          data={infraccionesPorTipo}
          total={totalInfraccionesHoy}
          onChartClick={() => setTipoModalOpen(true)}
        />
        <OficialesHoverCard
          data={infraccionesPorOficial}
          oficialesActivos={oficialesActivos}
          onChartClick={() => setOficialModalOpen(true)}
        />
      </div>

      {/* Gráfica + Mapa */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* GRÁFICA POR DÍA */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-bold mb-4 flex items-center text-gray-800 dark:text-gray-100">
            <TrendingUp className="w-5 h-5 mr-2 text-primary" />
            Infracciones por Día
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={infraccionesPorDiaFormateadas}>
              <Tooltip contentStyle={{ background: 'rgba(255,255,255,0.95)', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
              <Bar dataKey="count" fill="url(#gradient)" radius={[8, 8, 0, 0]} />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <defs>
                <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#60a5fa" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* MAPA CON DOBLE CLIC */}
        <div
          className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 cursor-pointer hover:shadow-xl transition-shadow"
          onDoubleClick={() => setMapModalOpen(true)}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center">
              <MapPin className="w-5 h-5 mr-2 text-primary" />
              {mapView === 'ultimas' ? 'Últimas Infracciones' : 'Colonias con Más Infracciones'}
            </h3>
            <div className="flex gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
              <button
                onClick={(e) => { e.stopPropagation(); setMapView('ultimas'); }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${mapView === 'ultimas' ? 'bg-white dark:bg-gray-700 text-primary shadow-sm' : 'text-gray-600 dark:text-gray-400'}`}
              >
                Últimas
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setMapView('colonias'); }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${mapView === 'colonias' ? 'bg-white dark:bg-gray-700 text-primary shadow-sm' : 'text-gray-600 dark:text-gray-400'}`}
              >
                Estadísticas
              </button>
            </div>
          </div>

          <div className="h-64 rounded-xl overflow-hidden border border-gray-300 dark:border-gray-600">
            <Suspense fallback={<div className="h-full flex items-center justify-center text-gray-500">Cargando mapa...</div>}>
              {mapView === 'ultimas' ? (
                <MapWithAddressGeocode infracciones={infraccionesParaMapaNormalizadas} />
              ) : (
                <MapColoniasStats estadisticas={estadisticasDirecciones} />
              )}
            </Suspense>
          </div>

          {mapView === 'colonias' && (
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{estadisticasDirecciones.total}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Total</p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{estadisticasDirecciones.porcentajeConCoordenadas}%</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Con GPS</p>
              </div>
              <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-lg">
                <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{estadisticasDirecciones.sinCoordenadas}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Sin GPS</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ÚLTIMAS INFRACCIONES */}
      <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-bold mb-4">Últimas Infracciones Registradas</h3>
        <div className="space-y-3">
          {ultimasInfracciones.map((inf) => {
            // Construir dirección
            const direccionTexto = inf.direccion?.calle
              ? [
                  inf.direccion.calle,
                  inf.direccion.numeroExterior,
                  inf.direccion.colonia
                ].filter(Boolean).join(', ')
              : 'Sin dirección';

            // Nombre del oficial
            const oficialNombre = inf.oficial
              ? `${inf.oficial.nombre} ${inf.oficial.apellidoPaterno}`.trim()
              : 'Sin oficial';

            return (
              <button
                key={inf.idInfraccion}
                onClick={() => {
                  setSelectedInfraccion(inf);
                  setModalOpen(true);
                }}
                className="w-full text-left flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
              >
                <div>
                  <p className="font-medium text-sm">{inf.folio}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(inf.fechaHora), 'dd MMM yyyy, HH:mm', { locale: es })}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{direccionTexto}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-sm">
                    ${inf.montoInfraccion.toLocaleString('es-MX')}
                  </p>
                  <p className="text-xs text-muted-foreground">{oficialNombre}</p>
                </div>
              </button>
            );
          })}
        </div>
        {ultimasInfracciones.length === 0 && (
          <p className="text-center text-muted-foreground text-sm mt-4">No hay infracciones registradas</p>
        )}
      </div>

      {/* MODALES */}
      {selectedInfraccion && (
        <InfraccionDetailModal
          infraccion={{
            idInfraccion: selectedInfraccion.idInfraccion,
            folio: selectedInfraccion.folio,
            folioBoleta: selectedInfraccion.folioBoleta,
            fechaHora: selectedInfraccion.fechaHora,
            montoInfraccion: selectedInfraccion.montoInfraccion,
            tipoInfraccion: selectedInfraccion.tipoInfraccion,
            contribuyentes: selectedInfraccion.contribuyentes,
            estados_adeudo: selectedInfraccion.estados_adeudo,
            infractores_no_registrados: selectedInfraccion.infractores_no_registrados,
            direccion: selectedInfraccion.direccion?.calle
              ? [
                  selectedInfraccion.direccion.calle,
                  selectedInfraccion.direccion.numeroExterior,
                  selectedInfraccion.direccion.colonia
                ].filter(Boolean).join(', ')
              : 'Sin dirección',
            oficialNombre: selectedInfraccion.oficial
              ? `${selectedInfraccion.oficial.nombre} ${selectedInfraccion.oficial.apellidoPaterno}`.trim()
              : 'Sin oficial',
            observacionesGenerales: selectedInfraccion.observacionesGenerales ?? undefined,
            idOficial: selectedInfraccion.idOficial,
            idDireccionInfraccion: selectedInfraccion.idDireccionInfraccion ?? undefined
          }}
          open={modalOpen}
          onOpenChange={setModalOpen}
        />
      )}
      <ChartDetailModal
        title="Infracciones por Hora del Día (Hoy)"
        data={infraccionesPorHora}
        total={infraccionesHoy}
        open={horaModalOpen}
        onOpenChange={setHoraModalOpen}
      />
      <ChartDetailModal
        title="Infracciones por Tipo de Multa (Hoy)"
        data={infraccionesPorTipo}
        total={totalInfraccionesHoy}
        open={tipoModalOpen}
        onOpenChange={setTipoModalOpen}
      />
      <ChartDetailModal
        title="Infracciones por Oficial (Hoy)"
        data={infraccionesPorOficial.filter(d => d.count > 0)}
        total={infraccionesHoy}
        open={oficialModalOpen}
        onOpenChange={setOficialModalOpen}
      />
      <MapDetailModal
        infracciones={infraccionesParaMapaNormalizadas}
        open={mapModalOpen}
        onOpenChange={setMapModalOpen}
      />
    </div>
  );
};

// === POPOVERS Y COMPONENTES ===
interface InfraccionesHoyPopoverProps {
  infraccionesHoy: number;
  data: InfraccionPorHora[];
  onChartClick: () => void;
}

function InfraccionesHoyPopover({ infraccionesHoy, data, onChartClick }: InfraccionesHoyPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <div className="group relative overflow-hidden bg-white dark:bg-gray-900 p-5 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all cursor-pointer">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-500 opacity-5 group-hover:opacity-10 transition-opacity"></div>
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{infraccionesHoy}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Infracciones Hoy</p>
            </div>
            <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
              <Ticket className="w-6 h-6" />
            </div>
          </div>
        </div>
      </PopoverTrigger>

      <PopoverContent className="w-96 p-4" side="top" align="center">
        <h4 className="font-bold text-sm mb-3 text-center">Infracciones por Hora (Hoy)</h4>
        <div onClick={onChartClick} className="cursor-pointer">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={data} margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
              <XAxis dataKey="hora" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => `${v} infracción${v !== 1 ? 'es' : ''}`} />
              <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 space-y-1 max-h-32 overflow-y-auto">
          {data.map((h, i) => (
            <div key={i} className="flex justify-between text-xs">
              <span className="text-muted-foreground">{h.hora}</span>
              <span className="font-medium">{h.count}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 text-center text-xs text-muted-foreground">
          Total: <span className="font-semibold">{infraccionesHoy}</span>
        </div>
      </PopoverContent>
    </Popover>
  );
}

interface InfraccionesPorTipoCardProps {
  data: InfraccionPorTipo[];
  total: number;
  onChartClick: () => void;
}

function InfraccionesPorTipoCard({ data, total, onChartClick }: InfraccionesPorTipoCardProps) {
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  return (
    <Popover>
      <PopoverTrigger asChild>
        <div className="group relative overflow-hidden bg-white dark:bg-gray-900 p-5 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all cursor-pointer">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-red-500 opacity-5 group-hover:opacity-10 transition-opacity"></div>
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{total}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Infracciones por Tipo</p>
            </div>
            <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white">
              <AlertCircle className="w-6 h-6" />
            </div>
          </div>
        </div>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-4" side="top" align="center">
        <h4 className="font-bold text-sm mb-3 text-center">Infracciones por Tipo (Hoy)</h4>
        <div onClick={onChartClick} className="cursor-pointer">
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={data} dataKey="value" cx="50%" cy="50%" innerRadius={40} outerRadius={70}>
                {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 space-y-1 max-h-32 overflow-y-auto">
          {data.map((item, i) => (
            <div key={i} className="flex justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-muted-foreground truncate max-w-32">{item.name}</span>
              </div>
              <span className="font-medium">{item.value}</span>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

interface OficialesHoverCardProps {
  data: InfraccionPorOficial[];
  oficialesActivos: number;
  onChartClick: () => void;
}

function OficialesHoverCard({ data, oficialesActivos, onChartClick }: OficialesHoverCardProps) {
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  const dataWithCount = data.filter(d => d.count > 0);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <div className="group relative overflow-hidden bg-white dark:bg-gray-900 p-5 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all cursor-pointer">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-pink-500 opacity-5 group-hover:opacity-10 transition-opacity"></div>
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{oficialesActivos}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Oficiales Activos</p>
            </div>
            <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white">
              <Users className="w-6 h-6" />
            </div>
          </div>
        </div>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-4" side="top" align="center">
        <h4 className="font-bold text-sm mb-3 text-center">Infracciones por Oficial</h4>
        {dataWithCount.length > 0 ? (
          <>
            <div onClick={onChartClick} className="cursor-pointer">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={dataWithCount} dataKey="count" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5}>
                    {dataWithCount.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 space-y-1 max-h-32 overflow-y-auto">
              {dataWithCount.map((item, i) => (
                <div key={i} className="flex justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-muted-foreground truncate max-w-32" title={item.nombre}>
                      {item.nombre.length > 14 ? item.nombre.substring(0, 14) + '...' : item.nombre}
                    </span>
                  </div>
                  <span className="font-medium">{item.count}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="text-center text-sm text-muted-foreground py-8">No hay datos</p>
        )}
      </PopoverContent>
    </Popover>
  );
}

interface KPICardProps {
  title: string;
  value: string;
  icon: string;
  gradient: string;
}

function KPICard({ title, value, icon, gradient }: KPICardProps) {
  const IconComponent = iconMap[icon] || Shield;
  return (
    <div className="group relative overflow-hidden bg-white dark:bg-gray-900 p-5 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all">
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-5 group-hover:opacity-10 transition-opacity`}></div>
      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">{value}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{title}</p>
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} text-white`}>
          <Suspense fallback={<div className="w-6 h-6" />}>
            <IconComponent className="w-6 h-6" />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
