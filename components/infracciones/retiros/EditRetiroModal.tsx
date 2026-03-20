"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateRetiroSchema, UpdateRetiroFormData } from "@/schemas/retirosSchema";
import { updateRetiro } from "@/actions/retirosActions";
import { toast } from "sonner";
import { IGetRetiroResponse } from "@/interfaces/retirosInterfaces";
import { IGetObjetoRetiroResponse } from "@/interfaces/objetoRetiroInterfaces";
import { IGetFundamentoLegalResponse } from "@/interfaces/fundamentosLegalesInterfaces";
import { getObjetosRetiro } from "@/actions/objetoRetiroActions";
import { getFundamentosLegales } from "@/actions/fundamentosLegalesActions";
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
import { Loader2, Search, UserCheck } from "lucide-react";
import { useSession } from "next-auth/react";
import { BuscadorOficialModal, OficialSeleccionado } from "./BuscadorOficialModal";
import { Card } from "@/components/ui/card";
import { getOficialById } from "@/actions/oficialesActions";
import { IGetYardaResponse } from "@/interfaces/yardas/yardasInterface";
import { getYardas } from "@/actions/yardasActions";

interface EditRetiroModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  retiro: IGetRetiroResponse | null;
  onSuccess: () => void;
  objetosRetiro?: IGetObjetoRetiroResponse[];
  fundamentosLegales?: IGetFundamentoLegalResponse[];
  yardas?: IGetYardaResponse[];
}

export function EditRetiroModal({
  isOpen,
  onOpenChange,
  retiro,
  onSuccess,
  objetosRetiro: propObjetosRetiro,
  fundamentosLegales: propFundamentosLegales,
  yardas: propYardas,
}: EditRetiroModalProps) {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [modalOficialOpen, setModalOficialOpen] = useState(false);
  const [oficialSeleccionado, setOficialSeleccionado] = useState<OficialSeleccionado | null>(null);
  const [objetosRetiro, setObjetosRetiro] = useState<IGetObjetoRetiroResponse[]>(propObjetosRetiro || []);
  const [fundamentosLegales, setFundamentosLegales] = useState<IGetFundamentoLegalResponse[]>(propFundamentosLegales || []);
  const [yardas, setYardas] = useState<IGetYardaResponse[]>(propYardas || []);

  const form = useForm<UpdateRetiroFormData>({
    resolver: zodResolver(updateRetiroSchema),
    mode: "onBlur",
  });

  // Cargar catálogos si no se proporcionaron
  useEffect(() => {
    const cargarCatalogos = async () => {
      try {
        if (!propObjetosRetiro) {
          const objetosResponse = await getObjetosRetiro();
          if (!objetosResponse.error && objetosResponse.data) {
            setObjetosRetiro(objetosResponse.data);
          }
        }

        if (!propFundamentosLegales) {
          const fundamentosResponse = await getFundamentosLegales(1, 100);
          if (!fundamentosResponse.error && fundamentosResponse.data) {
            setFundamentosLegales(fundamentosResponse.data);
          }
        }

        if (!propYardas) {
          const yardasResponse = await getYardas(1, 100);
          if (!yardasResponse.error && yardasResponse.data) {
            setYardas(yardasResponse.data.filter(y => y.activo));
          }
        }
      } catch (error) {
        console.error("Error cargando catálogos:", error);
      }
    };

    if (isOpen && (!propObjetosRetiro || !propFundamentosLegales || !propYardas)) {
      cargarCatalogos();
    }
  }, [isOpen, propObjetosRetiro, propFundamentosLegales, propYardas]);

  const handleSelectOficial = (oficial: OficialSeleccionado) => {
    form.setValue("idOficialRetiro", oficial.idOficial);
    setOficialSeleccionado(oficial);
  };

  useEffect(() => {
    if (retiro && isOpen) {
      // Buscar el código del objeto de retiro desde el catálogo cargado
      const objetoRetiro = objetosRetiro.find(
        (obj) => obj.idObjetoRetiro === retiro.idObjetoRetiro
      );
      const codigoObjetoRetiro = objetoRetiro?.codigo || "";

      form.reset({
        folioRetiro: retiro.folioRetiro,
        idInfraccion: retiro.idInfraccion,
        idObjetoRetiro: retiro.idObjetoRetiro,
        codigoObjetoRetiro,
        idFundamentoLegal: retiro.idFundamentoLegal,
        fechaRetiro: retiro.fechaRetiro.split("T")[0],
        idOficialRetiro: retiro.idOficialRetiro,
        estadoBienes: retiro.estadoBienes || "",
        inventarioBienes: retiro.inventarioBienes,
        observacionesRetiro: retiro.observacionesRetiro || "",
        idYarda: retiro.idYarda || null,
        fechaIngresoYarda: retiro.fechaIngresoYarda
          ? retiro.fechaIngresoYarda.split("T")[0]
          : null,
        idGrua: retiro.idGrua || null,
        numeroGuiaGrua: retiro.numeroGuiaGrua || null,
        nombreResponsableVehiculo: retiro.nombreResponsableVehiculo || null,
        idUsuarioCreacion: Number(session?.user?.id_user),
      });

      // Cargar datos del oficial seleccionado desde el backend
      const cargarOficial = async () => {
        if (retiro.idOficialRetiro) {
          try {
            const oficial = await getOficialById(retiro.idOficialRetiro);
            if (oficial) {
              setOficialSeleccionado({
                idOficial: oficial.idOficial,
                nombre: oficial.nombre,
                apellidoPaterno: oficial.apellidoPaterno,
                apellidoMaterno: oficial.apellidoMaterno || "",
                numeroPlaca: oficial.numeroOficial,
              });
            }
          } catch (error) {
            console.error("Error cargando oficial:", error);
            setOficialSeleccionado(null);
          }
        } else {
          setOficialSeleccionado(null);
        }
      };

      cargarOficial();
    }
  }, [retiro, isOpen, form, session, objetosRetiro]);

  async function onSubmit(data: UpdateRetiroFormData) {
    if (!retiro) return;

    setIsLoading(true);
    try {
      const result = await updateRetiro(retiro.idRetiro, {
        folioRetiro: data.folioRetiro,
        idInfraccion: data.idInfraccion,
        idObjetoRetiro: data.idObjetoRetiro,
        idFundamentoLegal: data.idFundamentoLegal,
        fechaRetiro: data.fechaRetiro ? new Date(data.fechaRetiro).toISOString() : new Date().toISOString(),
        idOficialRetiro: oficialSeleccionado?.idOficial || data.idOficialRetiro,
        estadoBienes: data.estadoBienes || "",
        inventarioBienes: data.inventarioBienes,
        observacionesRetiro: data.observacionesRetiro || "",
        // Nota: yarda, grúa y campos relacionados siempre se envían como nulos
        // No hay catálogo de grúa ni yarda disponible actualmente
        idYarda: null,
        fechaIngresoYarda: null,
        idGrua: null,
        numeroGuiaGrua: null,
        nombreResponsableVehiculo: null,
        idUsuarioCreacion: Number(session?.user?.id_user),
      });

      if (result.error) {
        toast.error(result.message);
      } else {
        toast.success("✅ Retiro actualizado correctamente");
        onOpenChange(false);
        onSuccess();
      }
    } catch (error) {
      toast.error("Error al actualizar el retiro");
      console.error("❌ Error:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto ">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <div>
              <DialogTitle>Editar Retiro</DialogTitle>
              <DialogDescription className="flex flex-col sm:flex-row gap-2">
                <span>Actualiza la información del retiro:</span>
                <span>{retiro?.folioRetiro}</span>
              </DialogDescription>
            </div>
            <div className="flex gap-2 justify-end pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading} variant="save">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Actualizando...
                  </>
                ) : (
                  "Guardar Cambios"
                )}
              </Button>
            </div>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Información Básica */}
            <div className="grid grid-cols-2 gap-4">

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
                            <p className="text-wrap line-clamp-1"> {f.nombre} </p>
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
                name="estadoBienes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estado de Bienes</FormLabel>
                    <FormControl>
                      <Input placeholder="Ingrese el estado de los bienes" {...field} />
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
                      <Input
                        placeholder="Ingrese el número de guía"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />


              <FormField
                control={form.control}
                name="idOficialRetiro"
                render={() => (
                  <FormItem>
                    <FormLabel>Oficial Responsable</FormLabel>
                    <FormControl>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                        onClick={() => setModalOficialOpen(true)}
                      >
                        {oficialSeleccionado ? (
                          <div className="flex items-center gap-2">
                            <UserCheck className="h-4 w-4" />
                            <span>{oficialSeleccionado.nombre} {oficialSeleccionado.apellidoPaterno}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Search className="h-4 w-4" />
                            <span>Buscar oficial</span>
                          </div>
                        )}
                      </Button>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="idYarda"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Corralón de Almacenamiento</FormLabel>
                    <Select
                      onValueChange={(v) => field.onChange(v ? Number(v) : null)}
                      value={field.value !== undefined && field.value !== null ? String(field.value) : ""}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Seleccione el Corralón" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {yardas.map((y) => (
                          <SelectItem key={y.idYarda} value={String(y.idYarda)}>
                            {y.nombre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

            </div>

            {oficialSeleccionado && (
              <Card className="mt-4 p-3 bg-primary/5 border-primary/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-primary" />
                    <div className="text-sm">
                      <p className="font-medium">{oficialSeleccionado.nombre} {oficialSeleccionado.apellidoPaterno}</p>
                      <p className="text-xs text-muted-foreground">Placa: {oficialSeleccionado.numeroPlaca}</p>
                    </div>
                  </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setOficialSeleccionado(null);
                          form.setValue("idOficialRetiro", 0);
                        }}
                      >
                        ✕
                      </Button>
                </div>
              </Card>
            )}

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
                        placeholder="Ingrese el nombre del responsable"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </form>
        </Form>

        {/* Modal de búsqueda de oficiales */}
        <BuscadorOficialModal
          open={modalOficialOpen}
          onOpenChange={setModalOficialOpen}
          onSelectOficial={handleSelectOficial}
          oficialSeleccionado={oficialSeleccionado || undefined}
        />
      </DialogContent>
    </Dialog>
  );
}
