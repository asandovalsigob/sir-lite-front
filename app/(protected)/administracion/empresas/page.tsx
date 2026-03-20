import { getEmpresas } from '@/actions/empresaActions';
import { ListaEmpresas } from '@/components/administracion/empresas/ListaEmpresas';

export default async function EmpresasPage() {

  const { data: empresas } = await getEmpresas();

  return (
    <>
      <ListaEmpresas empresas={empresas ?? []} />
    </>
  );
}