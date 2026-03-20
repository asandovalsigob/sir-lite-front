import { getModulos } from '@/actions/moduloActions';
import RoutesList from '@/components/RoutesList';
import { PageHeader } from '@/components/shared/PageHeader';

export default async function ModulosPage() {


  const result = await getModulos();
  const modulos = result.data || [];

  return (
    <>
      <PageHeader
        title="Gestión de Módulos"
        description="Administra los módulos del sistema"
        icon="Package"
      >
        {/* <div className="flex items-center space-x-2">
          <CreateModuloModal />
        </div> */}
      </PageHeader>

      {/* <ModulosDataTable data={modulos} /> */}
      <RoutesList modulos={modulos} />
    </>
  );
}