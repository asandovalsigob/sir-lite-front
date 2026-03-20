"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createRetiroSchema, CreateRetiroFormData } from "@/schemas/retirosSchema";
import { createRetiro } from "@/actions/retirosActions";
import { toast } from "sonner";
import { getObjetosRetiro } from "@/actions/objetoRetiroActions";
import { getFundamentosLegales } from "@/actions/fundamentosLegalesActions";
import { IGetObjetoRetiroResponse } from "@/interfaces/objetoRetiroInterfaces";
import { IGetFundamentoLegalResponse } from "@/interfaces/fundamentosLegalesInterfaces";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";

interface CreateRetiroModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CreateRetiroModal({
  isOpen,
  onOpenChange,
  onSuccess,
}: CreateRetiroModalProps) {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [objetosRetiro, setObjetosRetiro] = useState<IGetObjetoRetiroResponse[]>([]);
  const [fundamentosLegales, setFundamentosLegales] = useState<IGetFundamentoLegalResponse[]>([]);

  // Cargar catálogos al abrir el modal
  useEffect(() => {
    if (!isOpen) return;

    const cargarCatalogos = async () => {
      try {
        const [objetosRes, fundamentosRes] = await Promise.all([
          getObjetosRetiro(),
          getFundamentosLegales(1, 100),
        ]);

        if (!objetosRes.error && objetosRes.data) {
          setObjetosRetiro(objetosRes.data);
        }
        if (!fundamentosRes.error && fundamentosRes.data) {
          setFundamentosLegales(fundamentosRes.data);
        }
      } catch (error) {
        console.error("Error cargando catálogos:", error);
      }
    };

    cargarCatalogos();
  }, [isOpen]);

  const form = useForm<CreateRetiroFormData>({
    resolver: zodResolver(createRetiroSchema),
    mode: "onBlur",
    defaultValues: {
      folioRetiro: "",
      idInfraccion: undefined,
      idObjetoRetiro: undefined,
      codigoObjetoRetiro: "",
      idFundamentoLegal: undefined,
      fechaRetiro: "",
      idOficialRetiro: undefined,
      estadoBienes: "",
      inventarioBienes: "",
      observacionesRetiro: "",
      idYarda: null,
      fechaIngresoYarda: null,
      idGrua: null,
      numeroGuiaGrua: null,
      nombreResponsableVehiculo: null,
      idUsuarioCreacion: session?.user?.id_user,
    },
  });

  async function onSubmit(data: CreateRetiroFormData) {
    setIsLoading(true);
    try {
      const result = await createRetiro({
        folioRetiro: data.folioRetiro,
        idInfraccion: data.idInfraccion,
        idObjetoRetiro: data.idObjetoRetiro,
        idFundamentoLegal: data.idFundamentoLegal,
        fechaRetiro: data.fechaRetiro ? new Date(data.fechaRetiro).toISOString() : new Date().toISOString(),
        idOficialRetiro: data.idOficialRetiro,
        estadoBienes: data.estadoBienes,
        inventarioBienes: data.inventarioBienes,
        observacionesRetiro: data.observacionesRetiro || "",
        // Nota: yarda, grúa y campos relacionados siempre se envían como nulos
        // No hay catálogo de grúa ni yarda disponible actualmente
        idYarda: null,
        fechaIngresoYarda: null,
        idGrua: null,
        numeroGuiaGrua: null,
        nombreResponsableVehiculo: null,
        idUsuarioCreacion: session?.user?.id_user || 0,
      });

      if (result.error) {
        toast.error(result.message);
      } else {
        toast.success("✅ Retiro creado correctamente");
        form.reset();
        onOpenChange(false);
        onSuccess();
      }
    } catch (error) {
      toast.error("Error al crear el retiro");
      console.error("❌ Error:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Crear Nuevo Retiro</DialogTitle>
          <DialogDescription>
            Completa la información del retiro de vehículos o bienes
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Información Básica */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="folioRetiro"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Folio de Retiro</FormLabel>
                    <FormControl>
                      <Input placeholder="FOL-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="idInfraccion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ID Infracción</FormLabel>
                    <FormControl>
                      <Input placeholder="ID de infracción" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="idObjetoRetiro"
                render={({ field }) => {
                  // Agrupar objetos retiro por categoría
                  const objetosAgrupados = objetosRetiro.reduce((acc, obj) => {
                    const [categoria] = obj.codigo.split("-");
                    if (!acc[categoria]) {
                      acc[categoria] = [];
                    }
                    acc[categoria].push({
                      id: Number(obj.idObjetoRetiro),
                      codigo: obj.codigo,
                      nombre: obj.nombre,
                    });
                    return acc;
                  }, {} as Record<string, Array<{ id: number; codigo: string; nombre: string }>>);

                  return (
                    <FormItem>
                      <FormLabel>Tipo de Retiro</FormLabel>
                      <Select
                        onValueChange={(v) => {
                          const idNum = Number(v);
                          field.onChange(idNum);
                          // Buscar el código del objeto retiro y actualizarlo en el formulario
                          const objetoSeleccionado = objetosRetiro.find(
                            (obj) => obj.idObjetoRetiro === idNum
                          );
                          if (objetoSeleccionado) {
                            form.setValue("codigoObjetoRetiro", objetoSeleccionado.codigo);
                          }
                        }}
                        value={field.value !== undefined && field.value !== null ? String(field.value) : undefined}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Seleccione el tipo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.entries(objetosAgrupados).map(([categoria, items]) => (
                            <SelectGroup key={categoria}>
                              <SelectLabel className="text-xs font-semibold text-orange-500 uppercase tracking-wider px-2 py-1.5">
                                {categoria}
                              </SelectLabel>
                              {items.map((item) => (
                                <SelectItem key={item.id} value={String(item.id)}>
                                  {item.nombre}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />

              <FormField
                control={form.control}
                name="idFundamentoLegal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fundamento Legal</FormLabel>
                    <Select
                      onValueChange={(v) => field.onChange(Number(v))}
                      value={field.value !== undefined && field.value !== null ? String(field.value) : undefined}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Seleccione el fundamento" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {fundamentosLegales.map((f) => (
                          <SelectItem key={f.idFundamento} value={String(f.idFundamento)}>
                            <p className="text-wrap line-clamp-1">{f.nombre}</p>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="fechaRetiro"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha del Retiro</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="idOficialRetiro"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Oficial Responsable</FormLabel>
                    <FormControl>
                      <Input placeholder="ID oficial" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="estadoBienes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estado de Bienes</FormLabel>
                    <FormControl>
                      <Input placeholder="Bueno, Regular, Malo" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="numeroGuiaGrua"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número de Guía (Grúa)</FormLabel>
                    <FormControl>
                      <Input placeholder="G-564" {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Información Adicional */}
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="inventarioBienes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Inventario de Bienes</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describa los bienes retirados..."
                        {...field}
                        rows={3}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="observacionesRetiro"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Observaciones</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Observaciones adicionales..."
                        {...field}
                        value={field.value || ""}
                        rows={3}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nombreResponsableVehiculo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Responsable del Vehículo (Opcional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nombre del responsable"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Acciones */}
            <div className="flex gap-2 justify-end pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  "Crear Retiro"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
