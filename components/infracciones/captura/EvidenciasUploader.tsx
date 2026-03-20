"use client";

import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { AlertCircle, Eye, FileIcon, Trash, UploadCloud, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { EvidenciaLocal } from "@/interfaces/vehicular/evidenciasInterface";
import { IGetCategoriaEvidenciaResponse } from "@/interfaces/categoriasEvidenciaInterfaces";

interface EvidenciasUploaderProps {
    evidencias: EvidenciaLocal[];
    setEvidencias: (next: EvidenciaLocal[] | ((prev: EvidenciaLocal[]) => EvidenciaLocal[])) => void;
    isUploadingEnabled?: boolean;
    categorias?: IGetCategoriaEvidenciaResponse[];
    onCategoriasLoaded?: (categorias: IGetCategoriaEvidenciaResponse[]) => void;
    onUpload?: () => Promise<void>;
    isEditing?: boolean;
}

export function EvidenciasUploader({ 
    evidencias, 
    setEvidencias, 
    isUploadingEnabled = true,
    categorias: categoriasFromProps = [],
    onUpload,    
    isEditing = false,
}: EvidenciasUploaderProps) {
    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewFile, setPreviewFile] = useState<EvidenciaLocal | null>(null);
    const [categorias, setCategorias] = useState<IGetCategoriaEvidenciaResponse[]>(categoriasFromProps);
    const inputRef = useRef<HTMLInputElement | null>(null);

    const PERMITIDAS_EXT = [".png", ".jpg", ".jpeg", ".pdf"];

    function esExtensionPermitida(nombre: string) {
        const lower = nombre.toLowerCase();
        return PERMITIDAS_EXT.some((ext) => lower.endsWith(ext));
    }

    function esTipoPermitido(tipo: string | undefined) {
        if (!tipo) return false;
        if (tipo.startsWith("image/")) {
            return tipo === "image/png" || tipo === "image/jpeg" || tipo === "image/jpg";
        }
        return tipo === "application/pdf";
    }

    // Actualizar categorías cuando cambian desde props (SSR desde page.tsx)
    useEffect(() => {
        if (categoriasFromProps && categoriasFromProps.length > 0) {
            setCategorias(categoriasFromProps);
        }
    }, [categoriasFromProps]);

    // Mantener previews para imágenes generadas con createObjectURL.
    // Si el componente se desmonta revocamos las URLs que hayamos creado aquí.
    const createdPreviewsRef = useRef<string[]>([]);
    useEffect(() => {
        // Para cada evidencia sin preview y que sea imagen, generar preview
        evidencias.forEach((ev, idx) => {
            try {
                if (!ev.preview && ev.file && ev.file.type && ev.file.type.startsWith("image/")) {
                    const url = URL.createObjectURL(ev.file);
                    createdPreviewsRef.current.push(url);
                    // Actualizar el item correspondiente con el preview recién creado
                    setEvidencias((prev) => {
                        const copy = prev.slice();
                        if (copy[idx] && !copy[idx].preview) {
                            copy[idx] = { ...copy[idx], preview: url };
                        }
                        return copy;
                    });
                }
            } catch {
                // noop
            }
        });

        return () => {
            // revocar solo las URLs que creamos en este hook
            createdPreviewsRef.current.forEach((u) => {
                try {
                    URL.revokeObjectURL(u);
                } catch {}
            });
            createdPreviewsRef.current = [];
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [evidencias]);

    const agregarEvidencias = (files: FileList | null) => {
        if (!files || !isUploadingEnabled) return;

        const arr = Array.from(files);

        // Validación estricta: si alguno no está permitido, abortar toda la selección
        const invalido = arr.find((f) => {
            const permitidoPorTipo = esTipoPermitido(f.type);
            const permitidoPorExt = esExtensionPermitida(f.name);
            return !(permitidoPorTipo && permitidoPorExt);
        });

        if (invalido) {
            console.log(`❌ Archivo no permitido: ${invalido.name} (type: ${invalido.type})`);
            toast.error("Tipo de archivo no permitido", { description: `\nSolo se permiten: PNG, JPG, JPEG y PDF.\nArchivo: ${invalido.name}` });
            // Limpiar el input para evitar que quede seleccionada la opción inválida
            if (inputRef.current) inputRef.current.value = "";
            return;
        }

        const nuevos: EvidenciaLocal[] = [];
        arr.forEach((f) => {
            const preview = f.type?.startsWith("image/") ? URL.createObjectURL(f) : undefined;
            const primeraCategoria = categorias.length > 0 ? categorias[0].idCategoriaEvidencia : undefined;
            const nuevaEvidencia = {
                file: f,
                preview,
                idCategoriaEvidencia: primeraCategoria,
                ordenVisualizacion: (evidencias.length + nuevos.length) + 1,
                descripcion: f.name,
            };
            nuevos.push(nuevaEvidencia);
        });
        setEvidencias(prev => [...prev, ...nuevos]);
        // Limpiar el input tras procesar exitosamente para permitir re-selección del mismo archivo si se desea
        if (inputRef.current) inputRef.current.value = "";
    };

    const eliminarEvidencia = (index: number) => {
        setEvidencias(prev => {
            const copy = [...prev];
            const removed = copy.splice(index, 1)[0];
            if (removed?.preview) URL.revokeObjectURL(removed.preview);
            return copy;
        });
    };

    const abrirPreview = (item: EvidenciaLocal) => {
        setPreviewFile(item);
        setPreviewOpen(true);
    };

    return (
        <motion.div 
          className="space-y-6"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
            {/* ADVERTENCIA SI NO ESTÁ HABILITADA LA CARGA */}
            {!isUploadingEnabled && (
                <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg flex gap-3">
                    <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                            Crea o actualiza la infracción primero
                        </p>
                        <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                            Para subir evidencias, debe crear la infracción y completar todos los pasos anteriores.
                        </p>
                    </div>
                </div>
            )}

            {/* =============== BOTÓN PARA AGREGAR ARCHIVOS ==================== */}
            <div className="flex gap-2 items-center">
                <input
                    ref={inputRef}
                    id="input-evidencias"
                    type="file"
                    accept="image/*,application/pdf"
                    multiple
                    onChange={(e) => agregarEvidencias(e.target.files)}
                    className="hidden"
                    disabled={!isUploadingEnabled}
                />
                <Button 
                    type="button" 
                    onClick={() => inputRef.current?.click()}
                    disabled={!isUploadingEnabled}
                >
                    <UploadCloud className="mr-2 h-4 w-4" />
                    Seleccionar archivos
                </Button>
                {evidencias.length > 0 && (
                    <span className="text-sm text-muted-foreground">
                        {evidencias.length} archivo(s) seleccionado(s)
                    </span>
                )}
                {evidencias.length > 0 && isUploadingEnabled && !isEditing && (
                    <Button 
                        type="button"
                        variant="save"
                        className="ml-auto"
                        onClick={onUpload}
                        disabled={!onUpload}
                    >
                        <UploadCloud className="mr-2 h-4 w-4" />
                        Subir Evidencias
                    </Button>
                )}
            </div>

            {/* =============== LISTA DE EVIDENCIAS ==================== */}
            {evidencias.length === 0 ? (
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                    <UploadCloud className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">No hay evidencias adjuntas</p>
                    {!isUploadingEnabled && (
                        <p className="text-xs text-muted-foreground mt-2">Primero debe crear la infracción</p>
                    )}
                </div>
            ) : (
                <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                    <AnimatePresence mode="wait">
                    {evidencias.map((ev, idx) => (
                        <motion.div 
                          key={idx} 
                          className="border rounded-lg overflow-hidden"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2, delay: idx * 0.05 }}
                        >
                            {/* =============== HEADER CON PREVIEW Y ACCIONES ==================== */}
                            <div className="p-4 bg-gray-50 dark:bg-slate-900 space-y-4">
                                <div className="flex gap-4 items-start">
                                    <div className="flex-shrink-0">
                                        {ev.preview ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={ev.preview}
                                                alt={ev.file.name}
                                                className="h-20 w-20 object-cover rounded cursor-pointer hover:opacity-75"
                                                onClick={() => abrirPreview(ev)}
                                            />
                                        ) : (
                                            <div className="flex items-center justify-center h-20 w-20 bg-gray-200 dark:bg-gray-700 rounded">
                                                <FileIcon className="h-8 w-8 text-gray-400" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-medium text-sm truncate">{ev.file.name}</h4>
                                        <p className="text-xs text-muted-foreground">
                                            {(ev.file.size / 1024 / 1024).toFixed(2)} MB
                                        </p>
                                    </div>

                                    <div className="flex gap-2 flex-shrink-0">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => abrirPreview(ev)}
                                            title="Ver archivo completo"
                                        >
                                            <Eye className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="destructive"
                                            onClick={() => eliminarEvidencia(idx)}
                                            title="Eliminar archivo"
                                        >
                                            <Trash className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            {/* =============== FORMULARIO DE METADATOS (SIEMPRE VISIBLE) ==================== */}
                            <div className="p-4 space-y-4 border-t">
                                {/* Categoría */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Categoría de Evidencia</label>
                                    <Select
                                        value={String(ev.idCategoriaEvidencia || "")}
                                        onValueChange={(value) => {
                                            console.log(`📋 Categoría seleccionada para evidencia ${idx}:`, value);
                                            setEvidencias(prev => {
                                                const copy = [...prev];
                                                copy[idx] = { ...copy[idx], idCategoriaEvidencia: Number(value) };
                                                console.log(`📋 Evidencias actualizadas:`, copy[idx]);
                                                return copy;
                                            })
                                        }}
                                        disabled={categorias.length === 0}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder={categorias.length === 0 ? "Sin categorías disponibles" : "Seleccionar categoría"} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categorias && categorias.length > 0 ? (
                                                categorias.map((categoria) => (
                                                    <SelectItem key={categoria.idCategoriaEvidencia} value={String(categoria.idCategoriaEvidencia)}>
                                                        {categoria.nombre} {categoria.esPublico ? "(Público)" : "(Privado)"}
                                                    </SelectItem>
                                                ))
                                            ) : (
                                                <SelectItem value="" disabled>
                                                    No hay categorías disponibles
                                                </SelectItem>
                                            )}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Orden de Visualización */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Orden de Visualización</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={ev.ordenVisualizacion || 1}
                                        onChange={(e) =>
                                            setEvidencias(prev => {
                                                const copy = [...prev];
                                                copy[idx] = { ...copy[idx], ordenVisualizacion: parseInt(e.target.value) || 1 };
                                                return copy;
                                            })
                                        }
                                        className="w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-slate-800 dark:border-slate-700"
                                    />
                                </div>

                                {/* Descripción */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Descripción</label>
                                    <textarea
                                        value={ev.descripcion || ""}
                                        onChange={(e) =>
                                            setEvidencias(prev => {
                                                const copy = [...prev];
                                                copy[idx] = { ...copy[idx], descripcion: e.target.value };
                                                return copy;
                                            })
                                        }
                                        placeholder="Describe el contenido de esta evidencia..."
                                        className="w-full px-3 py-2 border rounded-md text-sm bg-white dark:bg-slate-800 dark:border-slate-700 resize-none"
                                        rows={3}
                                    />
                                </div>
                            </div>
                        </motion.div>
                    ))}
                    </AnimatePresence>
                </motion.div>
            )}

            {/* =============== MODAL DE PREVISUALIZACIÓN ==================== */}
            {previewOpen && previewFile && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white dark:bg-slate-950 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto">
                        <div className="sticky top-0 bg-white dark:bg-slate-950 flex justify-end gap-2 p-4 border-b">
                            <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                onClick={() => {
                                    if (!previewFile) return;
                                    const idx = evidencias.findIndex(
                                        (ev) =>
                                            ev.file === previewFile.file ||
                                            (ev.file.name === previewFile.file.name &&
                                                ev.file.size === previewFile.file.size &&
                                                ev.file.lastModified === previewFile.file.lastModified)
                                    );
                                    if (idx !== -1) eliminarEvidencia(idx);
                                    setPreviewOpen(false);
                                }}
                            >
                                <Trash className="mr-2 h-4 w-4" />
                                Eliminar
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => setPreviewOpen(false)}
                            >
                                <X className="mr-2 h-4 w-4" />
                                Cerrar
                            </Button>
                        </div>
                        <div className="p-4 flex justify-center items-center">
                            {previewFile.preview ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={previewFile.preview}
                                    alt={previewFile.file.name}
                                    className="max-h-[80vh] w-auto max-w-full object-contain"
                                />
                            ) : (
                                <object
                                    data={URL.createObjectURL(previewFile.file)}
                                    type={previewFile.file.type}
                                    width="100%"
                                    height="600"
                                    className="max-h-[80vh] w-full"
                                >
                                    No se puede previsualizar este archivo.
                                </object>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </motion.div>
    );
}
