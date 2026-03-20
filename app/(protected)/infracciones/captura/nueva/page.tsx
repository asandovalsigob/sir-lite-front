import { getConceptosInfraccion } from "@/actions/infraccionesActions";
import { getConceptosAdeudo } from "@/actions/conceptosAdeudoActions";
import { getValoresUma } from "@/actions/valoresUmaActions";
import { getCategoriasEvidencia } from "@/actions/categoriasEvidenciaActions";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { NuevoFormularioInfraccion } from "@/components/infracciones/captura/NuevoFormularioInfraccion";
import { InfraccionProvider } from "@/contexts/InfraccionContext";
import { ConceptoInfraccion, IGetConceptosInfraccionResponse } from "@/interfaces/vehicular/infraccionInterfaces";
import { IGetConceptoAdeudoResponse } from "@/interfaces/conceptosAdeudoInterfaces";
import { IGetValorUmaResponse } from "@/interfaces/valoresUmaInterfaces";
import { IGetCategoriaEvidenciaResponse } from "@/interfaces/categoriasEvidenciaInterfaces";

export default async function NuevaInfraccionPage() {

  // Obtener tipos de infracción desde la API
  // Nota: En la API se llaman "ConceptoInfraccion" pero son los tipos/conceptos de infracción (ESTAC-01, VEL-01, etc.)
  const tiposInfraccionResponse: IGetConceptosInfraccionResponse = await getConceptosInfraccion();
  // console.log("🚀 ~ NuevaInfraccionPage ~ tiposInfraccionResponse:", tiposInfraccionResponse)
  const tiposInfraccion: ConceptoInfraccion[] = tiposInfraccionResponse.data;

  // Obtener conceptos de adeudo desde la API
  const conceptosAdeudoResponse = await getConceptosAdeudo();
  const conceptosAdeudo: IGetConceptoAdeudoResponse[] = conceptosAdeudoResponse.data || [];

  // Obtener el valor vigente de UMA
  const valoresUmaResponse = await getValoresUma();
  const valoresUma: IGetValorUmaResponse[] = valoresUmaResponse.data || [];
    const valorUmaVigente = valoresUma.find(v => v.esVigente)?.valorDiario;

  // Obtener categorías de evidencia
  const categoriasEvidenciaResponse = await getCategoriasEvidencia();
  const categoriasEvidencia: IGetCategoriaEvidenciaResponse[] = categoriasEvidenciaResponse.data || [];

    // Validar datos faltantes
    const datosFaltantes: string[] = [];
    if (!tiposInfraccion || tiposInfraccion.length === 0) datosFaltantes.push("Tipos de infracción");
    if (!conceptosAdeudo || conceptosAdeudo.length === 0) datosFaltantes.push("Conceptos de adeudo");
    if (!valoresUma || valoresUma.length === 0 || !valorUmaVigente) datosFaltantes.push("Valor UMA vigente");
    if (!categoriasEvidencia || categoriasEvidencia.length === 0) datosFaltantes.push("Categorías de evidencia");

    if (datosFaltantes.length > 0) {
      // Usar next/router solo en client components, así que el botón será un enlace simple
      return (
        <div className="max-w-lg mx-auto mt-12 p-6 border rounded-lg bg-red-50 text-red-800 space-y-4">
          <h2 className="text-xl font-bold">Falta información para el llenado de la infracción</h2>
          <p>No se puede crear la infracción porque faltan los siguientes datos requeridos:</p>
          <ul className="list-disc ml-6">
            {datosFaltantes.map((dato) => (
              <li key={dato}>{dato}</li>
            ))}
          </ul>
          <p className="text-sm">Los datos faltantes deben ser capturados por los usuarios administradores del sistema. Si tienes permisos, ingresa a la sección correspondiente para registrar la información.</p>
          <div className="mt-4">
            <Button asChild variant="outline" className="gap-2">
              <Link href="/infracciones/captura">
                <ArrowLeft className="h-4 w-4" />
                Regresar
              </Link>
            </Button>
          </div>
        </div>
      );
    }

    return (
      <InfraccionProvider>
        <div className="space-y-6">
          <NuevoFormularioInfraccion
            tiposInfraccion={tiposInfraccion}
            conceptosAdeudo={conceptosAdeudo}
            valorUmaVigente={valorUmaVigente}
            categoriasEvidencia={categoriasEvidencia}
          />
        </div>
      </InfraccionProvider>
    );
}
