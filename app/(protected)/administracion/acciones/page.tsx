import { getAcciones, getAccionesEstadisticas } from '@/actions/accionActions';
import { AccionesDataTable } from '@/components/administracion/acciones/AccionesDataTable';
import { CreateAccionModal } from '@/components/administracion/acciones/CreateAccionModal';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';

export default async function AccionesPage() {

  const { data: acciones, error: accionesError, message: accionesMessage } = await getAcciones();
  await getAccionesEstadisticas();

  if (accionesError || !acciones) {
    return <ErrorState message={accionesMessage} />;
  }

  return (
    <>
      <PageHeader
        title="Gestión de Acciones"
        description="Administra las acciones y permisos del sistema"
        icon="Zap"
      >
        <CreateAccionModal />
      </PageHeader>

      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <AccionesDataTable data={acciones} />
      </div>
    </>
  );
}