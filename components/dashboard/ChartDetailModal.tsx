'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { Download, X } from 'lucide-react';
import { useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// INPUT: datos crudos (flexibles)
interface ChartDataInput {
  name?: string;
  value?: number;
  hora?: string;
  count?: number;
  nombre?: string;
  [key: string]: unknown;
}

// OUTPUT: datos normalizados (para gráfica)
interface ChartData extends ChartDataInput {
  name: string;
  value: number;
}

interface ChartDetailModalProps {
  title: string;
  data: ChartDataInput[];
  total: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chartType?: 'pie' | 'bar';
}

export default function ChartDetailModal({
  title,
  data = [],
  total = 0,
  open,
  onOpenChange,
  chartType: forcedChartType,
}: ChartDetailModalProps) {
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  const chartRef = useRef<HTMLDivElement>(null);

  // Detectar tipo de gráfica
  const hasHora = data.length > 0 && 'hora' in data[0];
  const hasCount = data.length > 0 && 'count' in data[0];
  const hasNameValue = data.length > 0 && 'name' in data[0] && 'value' in data[0];

  const chartType = forcedChartType 
    || (hasHora && hasCount ? 'bar' 
    : (hasNameValue ? 'pie' : 'pie'));

  // Normalizar datos
  const normalizedData: ChartData[] = data
    .map((item): ChartData | null => {
      if ('hora' in item && typeof item.count === 'number' && item.hora) {
        return { name: item.hora, value: item.count };
      }
      if ('name' in item && typeof item.value === 'number' && item.name) {
        return { name: item.name, value: item.value };
      }
      if ('nombre' in item && typeof item.count === 'number' && item.nombre) {
        return { name: item.nombre, value: item.count };
      }
      return null;
    })
    .filter((d): d is ChartData => d !== null && d.value > 0);

  const exportToPDF = async () => {
  if (!chartRef.current) return;

  try {
    // Clonar y limpiar estilos
    const element = chartRef.current;
    const clone = element.cloneNode(true) as HTMLElement;
    
    // Aplicar estilos seguros para PDF
    const style = document.createElement('style');
    style.textContent = `
      * { 
        color: #000000 !important; 
        background-color: #ffffff !important; 
        font-family: Arial, sans-serif !important;
      }
      .bg-gray-50 { background-color: #f9fafb !important; }
      .text-gray-900 { color: #111827 !important; }
      .text-gray-600 { color: #4b5563 !important; }
      .text-gray-500 { color: #6b7280 !important; }
      .border-gray-200 { border-color: #e5e7eb !important; }
      .recharts-text { fill: #000000 !important; }
      .recharts-cartesian-axis-line { stroke: #000000 !important; }
      .recharts-cartesian-grid line { stroke: #e5e7eb !important; }
    `;
    clone.appendChild(style);

    document.body.appendChild(clone);

    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      onclone: (doc) => {
        // Asegurar que Recharts use colores seguros
        const svg = doc.querySelector('svg');
        if (svg) {
          svg.setAttribute('color-interpolation', 'sRGB');
        }
      }
    });

    document.body.removeChild(clone);

    const pdf = new jsPDF('landscape', 'mm', 'a4');
    const imgData = canvas.toDataURL('image/png');
    const imgWidth = 297;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    const yPosition = Math.max(10, (210 - imgHeight) / 2);

    pdf.addImage(imgData, 'PNG', 0, yPosition, imgWidth, imgHeight);
    pdf.save(`${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`);
  } catch (error) {
    console.error('Error PDF:', error);
    alert('Error al generar PDF');
  }
};

  if (normalizedData.length === 0 || total === 0) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">{title}</DialogTitle>
          </DialogHeader>
          <p className="text-center text-muted-foreground py-8">No hay datos</p>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* MODAL GRANDE */}
      <DialogContent 
        className="w-[95vw] max-w-none h-[85vh] p-0 rounded-xl overflow-hidden"
        style={{ maxWidth: '95vw', width: '95vw' }}
      >
        {/* HEADER */}
        <div className="absolute top-0 left-0 right-0 z-10 p-6 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <DialogTitle className="text-xl font-bold flex-1 text-center text-gray-900 dark:text-gray-100">
            {title}
          </DialogTitle>
          <div className="flex items-center gap-2">
            <button
              onClick={exportToPDF}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              <Download className="w-4 h-4" />
              PDF
            </button>
            <button
              onClick={() => onOpenChange(false)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* CONTENIDO CENTRADO */}
        <div ref={chartRef} className="flex items-center justify-center min-h-full bg-white p-8">
          <div className="w-full max-w-7xl mx-auto">
            {/* TÍTULO */}
            <h1 className="text-2xl font-bold text-center mb-8 text-gray-900">
              {title}
            </h1>

            {/* GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* GRÁFICA */}
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={500}>
                  {chartType === 'bar' ? (
                    <BarChart data={normalizedData} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} tick={{ fontSize: 14 }} />
                      <YAxis tick={{ fontSize: 14 }} />
                      <Tooltip formatter={(v: number) => `${v} infracción${v !== 1 ? 'es' : ''}`} />
                      <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  ) : (
                    <PieChart>
                      <Pie
                        data={normalizedData}
                        cx="50%" cy="50%"
                        innerRadius={90} outerRadius={160}
                        paddingAngle={3}
                        dataKey="value"
                        labelLine={false}
                        label={({ percent }) => percent && percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ''}
                      >
                        {normalizedData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: number) => `${v} infracción${v !== 1 ? 'es' : ''}`} />
                      <Legend verticalAlign="bottom" height={50} />
                    </PieChart>
                  )}
                </ResponsiveContainer>
                <p className="mt-6 text-lg font-medium text-gray-900">
                  Total: <span className="font-bold">{total} infracciones</span>
                </p>
              </div>

              {/* LISTA */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-800 mb-3">Detalles por Categoría</h2>
                {normalizedData.map((item, i) => {
                  const porcentaje = ((item.value / total) * 100).toFixed(1);
                  return (
                    <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-5 h-5 rounded-full" 
                          style={{ backgroundColor: chartType === 'bar' ? '#3b82f6' : COLORS[i % COLORS.length] }}
                        />
                        <span className="font-medium text-gray-900">{item.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-gray-900">{item.value}</span>
                        <span className="text-sm text-gray-600 ml-2">({porcentaje}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* PIE DE PÁGINA */}
            <div className="mt-12 text-center text-sm text-gray-500">
              Generado el {new Date().toLocaleDateString('es-MX')} a las {new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}