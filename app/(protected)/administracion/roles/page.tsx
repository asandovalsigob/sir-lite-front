import { getRoles } from '@/actions/rolActions';
import { RolesDataTable } from '@/components/administracion/roles/RolesDataTable';
import {CreateRoleModal} from '@/components/administracion/roles/CreateRoleModal';
import { PageHeader } from '@/components/shared/PageHeader';
import { ErrorState } from '@/components/shared/ErrorState';


export default async function RolesPage() {

  const { data: roles, error, message } = await getRoles();

  const safeRoles = Array.isArray(roles) ? roles : [];

  if (error) {
    return <ErrorState message={message} />;
  }

  return (
    <>
      <PageHeader
        title="Gestión de Roles"
        description="Administra los roles y permisos del sistema"
        icon="Shield"
      >
        <CreateRoleModal />
      </PageHeader>

      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-6">
          <RolesDataTable data={safeRoles} uppercaseFields={false} />
        </div>
      </div>
    </>
  );
}