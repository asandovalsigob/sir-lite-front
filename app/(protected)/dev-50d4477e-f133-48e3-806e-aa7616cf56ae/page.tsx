import { getModulos } from '@/actions/moduloActions';
import RoutesList from '@/components/RoutesList';

export default async function DevRoutesPage() {
  // Solo mostrar en desarrollo
  if (process.env.NODE_ENV === 'production') {
    return <div className="p-6">404 - Página no encontrada</div>;
  }

  const result = await getModulos();
  const modulos = result.data || [];

  return (
    <div className="p-6 border border-gray-300 rounded-lg bg-amber-50">
      <h1 className="text-2xl font-bold mb-4">🔧 Panel de Desarrollo</h1>
      <RoutesList
        modulos={modulos}
      />
    </div>
  );
}