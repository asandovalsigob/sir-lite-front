
import { getCajas } from "@/actions/cajasActions";
import { getContribuyentes } from "@/actions/contribuyenteActions";
import { getMetodosPago } from "@/actions/metodosPagoActions";
import { getPagos } from "@/actions/pagosActions";
import { getTerminales } from "@/actions/terminalesActions";
import { getTiposAdeudo } from "@/actions/tiposAdeudoActions";
import { PagosClient } from "@/components/recaudacion/pagos/PagosClient";

const DEFAULT_PAGE_SIZE = 20;
const LOOKUP_PAGE_SIZE = 100;

async function page() {
  const [pagosRes, metodosRes, cajasRes, terminalesRes, contribuyentesRes, tiposRes] = await Promise.all([
    getPagos(1, DEFAULT_PAGE_SIZE),
    getMetodosPago(1, LOOKUP_PAGE_SIZE, undefined, undefined, true),
    getCajas(1, LOOKUP_PAGE_SIZE),
    getTerminales(1, LOOKUP_PAGE_SIZE),
    getContribuyentes(1, LOOKUP_PAGE_SIZE),
    getTiposAdeudo(1, LOOKUP_PAGE_SIZE),
  ]);

  if (pagosRes.error) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Pagos</h1>
        <div className="bg-red-100 text-red-700 p-4 rounded-md">{pagosRes.message}</div>
      </div>
    );
  }

  const data = pagosRes.data || [];
  const total = pagosRes.total || 0;



  return (
    <div className="space-y-6">
      <PagosClient
        initialData={data}
        totalItems={total}
        pageSize={DEFAULT_PAGE_SIZE}
        metodosPago={metodosRes.error ? [] : metodosRes.data || []}
        cajas={cajasRes.error ? [] : cajasRes.data || []}
        terminales={terminalesRes.error ? [] : terminalesRes.data || []}
        contribuyentes={contribuyentesRes.error ? [] : contribuyentesRes.data || []}
        tiposAdeudo={tiposRes.error ? [] : tiposRes.data || []}
      />
    </div>
  );
}

export default page;