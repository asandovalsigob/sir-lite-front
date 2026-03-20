
import { ThemeClient } from '@/components/administracion/apariencia/ThemeClient';
import { PageHeader } from '@/components/shared/PageHeader';

export default async function AparienciaPage() {

  return (
    <>
      <PageHeader
        title="Personalización de Apariencia"
        description="Configura los colores y estilo visual del sistema"
        icon="Palette"
      />

      <div className="bg-white overflow-hidden rounded-none border-none p-0 sm:rounded-xl sm:border sm:shadow-sm sm:p-6">
        <ThemeClient />
      </div>
    </>
  );
}