import { getHorariosWithCount } from '@/actions/horarioActions';
import { CreateHorarioModal } from '@/components/administracion/horarios/CreateHorarioModal';
import { HorariosDataTable } from '@/components/administracion/horarios/HorariosDataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';

export default async function HorariosPage() {

  const { data: horarios, error, message } = await getHorariosWithCount();

  if (error || !horarios) {
    return <ErrorState message={message} />;
  }

  return (
    <>
      <PageHeader
        title="Gestión de Horarios"
        description="Administra los horarios del sistema"
        icon="Clock4"
      >
        <CreateHorarioModal />
      </PageHeader>

      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-6">
          <HorariosDataTable data={horarios} uppercaseFields={false} />
        </div>
      </div>
    </>
  );
}