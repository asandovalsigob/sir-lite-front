"use client";

import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Eye, Download, Trash, FileIcon, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { IEvidencia } from "@/interfaces/vehicular/evidenciasInterface";
import { IGetCategoriaEvidenciaResponse } from "@/interfaces/categoriasEvidenciaInterfaces";
import { deleteEvidencia, getSignedUrlEvidencia } from "@/actions/evidenciasActions";

interface EvidenciasListadoProps {
  evidencias: IEvidencia[];
  onEvidenciaEliminada: (idEvidencia: number) => Promise<void> | void;
  isLoading?: boolean;
  categorias?: IGetCategoriaEvidenciaResponse[];
}

export function EvidenciasListado({
  evidencias,
  onEvidenciaEliminada,
  isLoading = false,
  categorias = [],
}: EvidenciasListadoProps) {
  console.log("🚀 ~ EvidenciasListado ~ evidencias:", evidencias)
  console.log("🚀 ~ EvidenciasListado ~ categorias:", categorias)
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewEvidencia, setPreviewEvidencia] = useState<IEvidencia | null>(null);
  const [previewSignedUrl, setPreviewSignedUrl] = useState<string | null>(null);
  const [loadingEvidenciaId, setLoadingEvidenciaId] = useState<number | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [evidenciaAEliminar, setEvidenciaAEliminar] = useState<IEvidencia | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Función helper para obtener el nombre de la categoría por ID
  const obtenerNombreCategoria = (evidencia: IEvidencia): string => {
    // Primero intentar usar el objeto categorias_evidencia que viene del backend
    if (evidencia.categorias_evidencia?.nombre) {
      return evidencia.categorias_evidencia.nombre;
    }
    
    // Si no, buscar en el catálogo de categorías pasado como prop
    if (evidencia.idCategoriaEvidencia && categorias.length > 0) {
      const categoria = categorias.find(c => c.idCategoriaEvidencia === evidencia.idCategoriaEvidencia);
      return categoria?.nombre || "Categoría desconocida";
    }
    
    // Si no hay categoría, mostrar mensaje por defecto
    return "Sin categoría";
  };

  // Función helper para obtener si la categoría es pública o privada
  const obtenerAccesoCategoria = (evidencia: IEvidencia): { esPublico: boolean; label: string } => {
    // Primero intentar usar el objeto categorias_evidencia que viene del backend
    // PERO verificar que tenga esPublico definido (no undefined)
    if (evidencia.categorias_evidencia && evidencia.categorias_evidencia.esPublico !== undefined) {
      console.log(`📋 Evidencia ${evidencia.idEvidencia}: usando categorias_evidencia anidada - esPublico: ${evidencia.categorias_evidencia.esPublico}`);
      return {
        esPublico: evidencia.categorias_evidencia.esPublico,
        label: evidencia.categorias_evidencia.esPublico ? "Público" : "Privado"
      };
    }
    
    // Si la categoría anidada no tiene esPublico definido, buscar en el catálogo de categorías pasado como prop
    console.log(`📋 Evidencia ${evidencia.idEvidencia}: categorias_evidencia.esPublico es undefined, buscando en catálogo. idCategoriaEvidencia: ${evidencia.idCategoriaEvidencia}, categorias disponibles: ${categorias.length}`);
    
    if (evidencia.idCategoriaEvidencia && categorias.length > 0) {
      const categoria = categorias.find(c => c.idCategoriaEvidencia === evidencia.idCategoriaEvidencia);
      if (categoria) {
        console.log(`📋 Evidencia ${evidencia.idEvidencia}: categoría encontrada en catálogo - ${categoria.nombre}, esPublico: ${categoria.esPublico}`);
        return {
          esPublico: categoria.esPublico,
          label: categoria.esPublico ? "Público" : "Privado"
        };
      } else {
        console.log(`❌ Evidencia ${evidencia.idEvidencia}: categoría NO ENCONTRADA en catálogo. Buscó por ID: ${evidencia.idCategoriaEvidencia}`);
      }
    }
    
    // Default si no hay información
    console.log(`⚠️ Evidencia ${evidencia.idEvidencia}: usando default (Desconocido/Privado)`);
    return { esPublico: false, label: "Desconocido" };
  };

  const abrirPreview = async (evidencia: IEvidencia) => {
    setLoadingEvidenciaId(evidencia.idEvidencia);
    try {
      const result = await getSignedUrlEvidencia(evidencia.idEvidencia);
      if (result.success && result.signedUrl) {
        setPreviewEvidencia(evidencia);
        setPreviewSignedUrl(result.signedUrl);
        setPreviewOpen(true);
        console.log(`🔗 Signed URL obtenida (expira en ${result.expiresIn}s)`);
      } else {
        toast.error("Error al obtener la URL de visualización");
      }
    } catch (error) {
      console.error("❌ Error al obtener signed URL:", error);
      toast.error("Error al cargar la vista previa");
    } finally {
      setLoadingEvidenciaId(null);
    }
  };

  const abrirDialogoEliminar = (evidencia: IEvidencia) => {
    setEvidenciaAEliminar(evidencia);
    setDeleteDialogOpen(true);
  };

  const confirmarEliminar = async () => {
    if (!evidenciaAEliminar) return;

    setIsDeleting(true);
    try {
      const result = await deleteEvidencia(evidenciaAEliminar.idEvidencia);
      if (result.success) {
        toast.success("Evidencia eliminada correctamente");
        // Llamar el callback del padre (que será async en los formularios)
        await onEvidenciaEliminada(evidenciaAEliminar.idEvidencia);
        setDeleteDialogOpen(false);
        setEvidenciaAEliminar(null);
      } else {
        toast.error(result.message || "Error al eliminar la evidencia");
      }
    } catch (error) {
      console.error("❌ Error al eliminar evidencia:", error);
      toast.error("Error al eliminar la evidencia");
    } finally {
      setIsDeleting(false);
    }
  };

  const descargarEvidencia = async (evidencia: IEvidencia) => {
    try {
      const result = await getSignedUrlEvidencia(evidencia.idEvidencia);
      if (result.success && result.signedUrl) {
        const a = document.createElement("a");
        a.href = result.signedUrl;
        a.download = evidencia.nombreArchivo;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        toast.success("Descarga iniciada");
      } else {
        toast.error("Error al descargar la evidencia");
      }
    } catch (error) {
      console.error("❌ Error al descargar:", error);
      toast.error("Error al descargar");
    }
  };

  if (isLoading) {
    return (
      <div className="border-2 border-dashed rounded-lg p-8 text-center">
        <div className="inline-block animate-spin">
          <div className="h-6 w-6 border-3 border-blue-500 border-t-transparent rounded-full" />
        </div>
        <p className="text-sm text-muted-foreground mt-2">Cargando evidencias...</p>
      </div>
    );
  }

  if (evidencias.length === 0) {
    return (
      <div className="border-2 border-dashed rounded-lg p-8 text-center">
        <FileIcon className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">No hay evidencias subidas</p>
      </div>
    );
  }

  return (
    <>
      {/* =============== TABLA DE EVIDENCIAS ==================== */}
      <motion.div 
        className="space-y-3 relative"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        {isLoading && (
          <div className="absolute inset-0 z-50 bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm rounded-lg flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              <div className="h-8 w-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-medium text-muted-foreground">Actualizando evidencias...</p>
            </div>
          </div>
        )}
        <AnimatePresence mode="wait">
        {evidencias.map((ev, idx) => (
          <motion.div
            key={ev.idEvidencia}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, delay: idx * 0.05 }}
            className="border rounded-lg overflow-hidden hover:shadow-sm transition-shadow"
          >
            {/* Header */}
            <div className="p-4 bg-gray-50 dark:bg-slate-900 space-y-3">
              <div className="flex gap-4 items-start">
                {/* Preview thumbnail */}
                <div className="flex-shrink-0">
                  {ev.urlThumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={ev.urlThumbnail}
                      alt={ev.nombreArchivo}
                      className="h-20 w-20 object-cover rounded cursor-pointer hover:opacity-75"
                      onClick={() => abrirPreview(ev)}
                    />
                  ) : (
                    <div className="flex items-center justify-center h-20 w-20 bg-gray-200 dark:bg-gray-700 rounded">
                      <FileIcon className="h-8 w-8 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* File info */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm truncate">{ev.nombreArchivo}</h4>
                  <p className="text-xs text-muted-foreground">
                    {(parseInt(ev.tamanoBytes) / 1024 / 1024).toFixed(2)} MB
                  </p>
                  <div className="flex gap-2 mt-1">
                    {/* <span className="inline-block px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-100 text-xs rounded">
                      {ev.categoriaEvidencia}
                    </span> */}
                    <span
                      className={`inline-block px-2 py-1 text-xs rounded ${
                        ev.estadoRevision === "pendiente"
                          ? "bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-100"
                          : ev.estadoRevision === "aprobado"
                            ? "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-100"
                            : "bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-100"
                      }`}
                    >
                      {ev.estadoRevision}
                    </span>
                  </div>
                </div>

                {/* Acciones */}
                <div className="flex gap-2 flex-shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => abrirPreview(ev)}
                    disabled={loadingEvidenciaId === ev.idEvidencia}
                    title="Ver archivo"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => descargarEvidencia(ev)}
                    title="Descargar archivo"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => abrirDialogoEliminar(ev)}
                    title="Eliminar evidencia"
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Metadata */}
              <div className="text-xs text-muted-foreground space-y-1">
                <p>
                  <strong>Categoría:</strong> {obtenerNombreCategoria(ev)}
                </p>
                <p>
                  <strong>Acceso:</strong>
                  {" "}
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium ${
                      obtenerAccesoCategoria(ev).esPublico
                        ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                        : "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300"
                    }`}
                  >
                    {obtenerAccesoCategoria(ev).label}
                  </span>
                </p>
                <p>
                  <strong>Orden:</strong> {ev.ordenVisualizacion}
                </p>
                {ev.descripcion && (
                  <p>
                    <strong>Descripción:</strong> {ev.descripcion}
                  </p>
                )}
              </div>
            </div>

            {/* Status bar */}
            {ev.estadoRevision === "rechazado" && ev.motivoRechazo && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border-t border-red-200 dark:border-red-800 flex gap-2">
                <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-medium text-red-700 dark:text-red-300">
                    Rechazo: {ev.motivoRechazo}
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        ))}
        </AnimatePresence>
      </motion.div>

      {/* =============== MODAL DE PREVISUALIZACIÓN ==================== */}
      {previewOpen && previewEvidencia && previewSignedUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-slate-950 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto flex flex-col">
            <div className="sticky top-0 bg-white dark:bg-slate-950 flex justify-between items-center gap-2 p-4 border-b">
              <h3 className="font-medium truncate">{previewEvidencia.nombreArchivo}</h3>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setPreviewOpen(false);
                  setPreviewEvidencia(null);
                  setPreviewSignedUrl(null);
                }}
              >
                Cerrar
              </Button>
            </div>
            <div className="flex-1 overflow-auto flex justify-center items-center p-4">
              {previewEvidencia.formatoArchivo === "pdf" ? (
                <embed
                  src={previewSignedUrl}
                  type="application/pdf"
                  width="100%"
                  height="600"
                  className="max-h-[80vh] w-full"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewSignedUrl}
                  alt={previewEvidencia.nombreArchivo}
                  className="max-h-[80vh] w-auto max-w-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* =============== ALERT DIALOG DE CONFIRMACIÓN ELIMINACIÓN ==================== */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar evidencia</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Está seguro de que desea eliminar el archivo {evidenciaAEliminar?.nombreArchivo}? Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmarEliminar}
              disabled={isDeleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeleting ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Eliminando...
                </div>
              ) : (
                "Eliminar"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
