import { currentUser } from "@/lib/auth";
import { PageHeader } from '@/components/shared/PageHeader';
import { DashboardClient } from '@/components/dashboard/DashboardClient';

export default async function AdminDashboard() {
  const user = await currentUser();

  return (
    <>
      <PageHeader
        title="Panel de Administración"
        description={`Bienvenido, ${user?.name || 'Administrador'}`}
        icon="BarChart3"
      />
      <DashboardClient />
    </>
  );
}
