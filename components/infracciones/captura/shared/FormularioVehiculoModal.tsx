"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Car } from "lucide-react";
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
  FormDescription,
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
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { BuscadorMarcaModal } from "./BuscadorMarcaModal";
import { BuscadorColorModal } from "./BuscadorColorModal";
import { IMarca } from "@/interfaces/marcasVehicularInterface";
import { IColor } from "@/interfaces/coloresVehicularInterface";
import { IGetEstadoResponse } from "@/interfaces/estadosInterface";
import { getEstados } from "@/actions/estadosActions";
import { createVehiculoInfraccion, updateVehiculoInfraccion, CreateVehiculoPayload } from "@/actions/vehiculosActions";
import { VehiculoInfraccion } from "@/interfaces/vehicular/vehiculosInterface";

// Esquema de validación para el formulario de vehículo
const vehiculoFormSchema = z.object({
  tipoIdentificacion: z.enum(["placas", "sin_placas", "permiso_provisional", "permiso_menores_edad", "placas_americanas"], {
    message: "Seleccione un tipo de identificación",
  }),
  placaCapturada: z.string().optional(),
  numeroPermiso: z.string().optional(),
  numeroEconomico: z.string().optional(),
  vin: z.string().min(1, "El VIN debe tener al menos 1 carácter").max(20, "El VIN no puede exceder 20 caracteres").optional().or(z.literal("")),
  marcaCapturada: z.string().min(1, "La marca es requerida"),
  submarcaCapturada: z.string().optional(),
  modeloCapturado: z.string().optional(),
  anioCapturado: z.number().min(1900).max(new Date().getFullYear() + 1).optional().nullable(),
  colorCapturado: z.string().optional(),
  idColorNormalizado: z.number().optional().nullable(),
  anioPermiso: z.number().min(1900).max(new Date().getFullYear() + 1).optional().nullable(),
  lugarExpedicion: z.string().optional(),
  tipoServicio: z.enum(["PÚBLICO", "PRIVADO"]).optional(),
  propietarioVehiculo: z.string().optional(),
  usoVehiculoCapturado: z.string().optional(),
  idEstadoExpedicion: z.number().optional().nullable(),
  idMarcaNormalizada: z.number().min(1, "Seleccione una marca").optional().nullable(),
  tipoVehiculoCapturado: z.string().min(1, "El tipo de vehículo es requerido"),
  observaciones: z.string().optional(),
}).refine(
  (data) => {
    // Validar que al menos un tipo de identificación tenga valor
    if (data.tipoIdentificacion === "placas" || data.tipoIdentificacion === "placas_americanas") return !!data.placaCapturada?.trim();
    if (data.tipoIdentificacion === "permiso_provisional") return !!data.numeroPermiso?.trim();
    if (data.tipoIdentificacion === "permiso_menores_edad") return !!data.numeroPermiso?.trim();
    if (data.tipoIdentificacion === "sin_placas") return true;
    return true;
  },
  {
    message: "Debe proporcionar el valor de identificación según el tipo seleccionado",
    path: ["placaCapturada"],
  }
);

type VehiculoFormData = z.infer<typeof vehiculoFormSchema>;

interface FormularioVehiculoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (vehiculo: VehiculoInfraccion) => void;
  vehiculoEdit?: VehiculoInfraccion | null;
  marcaSearchText?: string;
}

export function FormularioVehiculoModal({
  open,
  onOpenChange,
  onSuccess,
  vehiculoEdit,
  marcaSearchText = "",
}: FormularioVehiculoModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [marcaModalOpen, setMarcaModalOpen] = useState(false);
  const [marcaSeleccionada, setMarcaSeleccionada] = useState<IMarca | null>(null);
  const [colorModalOpen, setColorModalOpen] = useState(false);
  const [colorSeleccionado, setColorSeleccionado] = useState<IColor | null>(null);
  const [estados, setEstados] = useState<IGetEstadoResponse[]>([]);
  const [isLoadingEstados, setIsLoadingEstados] = useState(false);

  const form = useForm<VehiculoFormData>({
    resolver: zodResolver(vehiculoFormSchema),
    mode: "onBlur",
    defaultValues: {
      tipoIdentificacion: "placas",
      placaCapturada: "",
      numeroPermiso: "",
      numeroEconomico: "",
      vin: "",
      marcaCapturada: "",
      submarcaCapturada: "",
      modeloCapturado: "",
      anioCapturado: null,
      colorCapturado: "",
      idColorNormalizado: null,
      anioPermiso: null,
      lugarExpedicion: "",
      tipoServicio: undefined,
      propietarioVehiculo: "",
      usoVehiculoCapturado: "",
      idEstadoExpedicion: null,
      idMarcaNormalizada: null,
      tipoVehiculoCapturado: "",
      observaciones: "",
    },
  });

  // Cargar estados al abrir modal
  useEffect(() => {
    if (open && estados.length === 0) {
      cargarEstados();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Prellenar formulario si hay vehículo a editar
  useEffect(() => {
    if (vehiculoEdit && open) {
      form.reset({
        tipoIdentificacion: vehiculoEdit.tipoIdentificacion as "placas" | "sin_placas" | "permiso_provisional" | "permiso_menores_edad" | "placas_americanas",
        placaCapturada: vehiculoEdit.placaCapturada || "",
        numeroPermiso: vehiculoEdit.numeroPermiso || "",
        numeroEconomico: vehiculoEdit.numeroEconomico || "",
        vin: vehiculoEdit.vin || "",
        marcaCapturada: vehiculoEdit.marcaCapturada || "",
        submarcaCapturada: vehiculoEdit.submarcaCapturada || "",
        modeloCapturado: vehiculoEdit.modeloCapturado || "",
        anioCapturado: vehiculoEdit.anioCapturado || null,
        colorCapturado: vehiculoEdit.colorCapturado || "",
        idColorNormalizado: vehiculoEdit.idColorNormalizado || null,
        anioPermiso: vehiculoEdit.anioPermiso || null,
        lugarExpedicion: vehiculoEdit.lugarExpedicion || "",
        tipoServicio: vehiculoEdit.tipoServicio as "PÚBLICO" | "PRIVADO" | undefined,
        propietarioVehiculo: vehiculoEdit.propietarioVehiculo || "",
        usoVehiculoCapturado: vehiculoEdit.usoVehiculoCapturado || "",
        idEstadoExpedicion: vehiculoEdit.idEstadoExpedicion || null,
        idMarcaNormalizada: vehiculoEdit.idMarcaNormalizada || null,
        tipoVehiculoCapturado: vehiculoEdit.tipoVehiculoCapturado || "",
        observaciones: vehiculoEdit.observaciones || "",
      });
      
      // Establecer marca seleccionada si existe
      if (vehiculoEdit.idMarcaNormalizada && vehiculoEdit.marcaCapturada) {
        setMarcaSeleccionada({
          idMarca: vehiculoEdit.idMarcaNormalizada,
          nombre: vehiculoEdit.marcaCapturada,
          codigo: "", // No tenemos el código, pero no es crítico para la visualización
          activo: true,
          fechaUltimaActualizacion: "",
          fechaCreacion: "", // Valor por defecto, ajustar si es necesario
          idUsuarioCreacion: 0, // Valor por defecto, ajustar si es necesario
          idUsuarioUltimaActualizacion: 0 // Valor por defecto, ajustar si es necesario
        });
      }
    } else if (!open) {
      // Resetear completamente al cerrar el modal
      form.reset({
        tipoIdentificacion: "placas",
        placaCapturada: "",
        numeroPermiso: "",
        numeroEconomico: "",
        vin: "",
        marcaCapturada: "",
        submarcaCapturada: "",
        modeloCapturado: "",
        anioCapturado: null,
        colorCapturado: "",
        idColorNormalizado: null,
        anioPermiso: null,
        lugarExpedicion: "",
        tipoServicio: undefined,
        propietarioVehiculo: "",
        usoVehiculoCapturado: "",
        idEstadoExpedicion: null,
        idMarcaNormalizada: null,
        tipoVehiculoCapturado: "",
        observaciones: "",
      });
      setMarcaSeleccionada(null);
      setColorSeleccionado(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehiculoEdit, open]);

  const cargarEstados = async () => {
    setIsLoadingEstados(true);
    try {
      const result = await getEstados(1, 100, undefined, undefined, true);
      if (!result.error) {
        setEstados(result.data || []);
      } else {
        toast.error("Error al cargar estados");
      }
    } catch (error) {
      console.error("Error cargando estados:", error);
      toast.error("Error al cargar estados");
    } finally {
      setIsLoadingEstados(false);
    }
  };

  const handleSelectMarca = (marca: IMarca) => {
    setMarcaSeleccionada(marca);
    form.setValue("marcaCapturada", marca.nombre.toUpperCase());
    form.setValue("idMarcaNormalizada", marca.idMarca);
  };

  const handleSelectColor = (color: IColor) => {
    setColorSeleccionado(color);
    form.setValue("colorCapturado", color.nombre.toUpperCase());
    form.setValue("idColorNormalizado", color.idColor);
  };

  const onSubmit = async (data: VehiculoFormData) => {
    setIsSubmitting(true);
    try {
      // Construir payload según el tipo de identificación
      const payload: CreateVehiculoPayload = {
        tipoIdentificacion: data.tipoIdentificacion,
        tipoVehiculoCapturado: data.tipoVehiculoCapturado,
        vin: data.vin || undefined,
        anioPermiso: data.anioPermiso || undefined,
        lugarExpedicion: data.lugarExpedicion || undefined,
        tipoServicio: data.tipoServicio || undefined,
        propietarioVehiculo: data.propietarioVehiculo || undefined,
        usoVehiculoCapturado: data.usoVehiculoCapturado || undefined,
        idEstadoExpedicion: data.idEstadoExpedicion || undefined,
        idMarcaNormalizada: data.idMarcaNormalizada || undefined,
        idColorNormalizado: data.idColorNormalizado || undefined,
        observaciones: data.observaciones || undefined,
      };

      // Agregar campos opcionales de marca/modelo/año/color
      if (data.marcaCapturada) payload.marcaCapturada = data.marcaCapturada;
      if (data.submarcaCapturada) payload.submarcaCapturada = data.submarcaCapturada;
      if (data.modeloCapturado) payload.modeloCapturado = data.modeloCapturado;
      if (data.anioCapturado) payload.anioCapturado = data.anioCapturado;
      if (data.colorCapturado) payload.colorCapturado = data.colorCapturado;

      // Asignar el valor al campo correspondiente
      if (data.tipoIdentificacion === "placas" || data.tipoIdentificacion === "placas_americanas") {
        payload.placaCapturada = data.placaCapturada;
      } else if (data.tipoIdentificacion === "permiso_provisional") {
        payload.numeroPermiso = data.numeroPermiso;
      } else if (data.tipoIdentificacion === "permiso_menores_edad") {
        payload.numeroPermiso = data.numeroPermiso;
      }
      // sin_placas no requiere datos adicionales

      let result;
      if (vehiculoEdit?.idVehiculoInfraccion) {
        result = await updateVehiculoInfraccion(String(vehiculoEdit.idVehiculoInfraccion), payload);
      } else {
        result = await createVehiculoInfraccion(payload);
      }

      if (result.success && result.data) {
        toast.success(result.message);
        onSuccess(result.data);
        onOpenChange(false);
        form.reset();
        setMarcaSeleccionada(null);
        setColorSeleccionado(null);
      } else {
        toast.error(result.error || result.message);
      }
    } catch (error) {
      console.error("Error guardando vehículo:", error);
      toast.error("Error inesperado al guardar el vehículo");
    } finally {
      setIsSubmitting(false);
    }
  };

  const tipoIdentificacion = form.watch("tipoIdentificacion");
  const mostrarAnioPermiso = tipoIdentificacion && tipoIdentificacion !== "placas" && tipoIdentificacion !== "placas_americanas";

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Car className="h-5 w-5" />
              {vehiculoEdit?.idVehiculoInfraccion ? "Editar Vehículo" : "Crear Nuevo Vehículo"}
            </DialogTitle>
            <DialogDescription>
              Complete la información del vehículo para la infracción
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                form.handleSubmit(onSubmit)(e);
              }} 
              className="space-y-4"
            >
              {/* Tipo de Identificación */}
              <FormField
                control={form.control}
                name="tipoIdentificacion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Identificación *</FormLabel>
                    <FormControl>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="placas">Placas</SelectItem>
                          <SelectItem value="sin_placas">Sin Placas</SelectItem>
                          <SelectItem value="permiso_provisional">Permiso Provisional</SelectItem>
                          <SelectItem value="permiso_menores_edad">Permiso Menores de Edad</SelectItem>
                          <SelectItem value="placas_americanas">Placas Americanas</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Campos dinámicos según tipo de identificación */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(tipoIdentificacion === "placas" || tipoIdentificacion === "placas_americanas") && (
                  <FormField
                    control={form.control}
                    name="placaCapturada"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Placa *</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Ingrese la placa"
                            className="uppercase"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {(tipoIdentificacion === "permiso_provisional" || tipoIdentificacion === "permiso_menores_edad") && (
                  <FormField
                    control={form.control}
                    name="numeroPermiso"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Número de Permiso *</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Ingrese número de permiso" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {tipoIdentificacion === "sin_placas" && (
                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground">Vehículo sin placas - Complete la información del vehículo</p>
                  </div>
                )}

                {/* VIN */}
                <FormField
                  control={form.control}
                  name="vin"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>VIN</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="Ingrese VIN" 
                          className="uppercase"
                          onChange={(e) => {
                            const value = e.target.value.toUpperCase();
                            field.onChange(value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Marca con buscador */}
              <FormField
                control={form.control}
                name="marcaCapturada"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Marca del Vehículo *</FormLabel>
                    <FormControl>
                      <div className="flex gap-2">
                        <Input
                          {...field}
                          placeholder="Seleccione una marca"
                          readOnly
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setMarcaModalOpen(true)}
                        >
                          Buscar Marca
                        </Button>
                      </div>
                    </FormControl>
                    <FormDescription>
                      {marcaSeleccionada && `Marca seleccionada: ${marcaSeleccionada.nombre} (${marcaSeleccionada.codigo})`}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Resto de campos del vehículo */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="submarcaCapturada"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Submarca</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="Ingrese la submarca"
                          className="uppercase"
                          onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="modeloCapturado"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Modelo</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="Ingrese el modelo"
                          className="uppercase"
                          onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="anioCapturado"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Año del Vehículo</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Ingrese el año"
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : null)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="colorCapturado"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Color</FormLabel>
                      <FormControl>
                        <div className="flex gap-2">
                          <Input
                            {...field}
                            placeholder="Seleccione un color"
                            readOnly
                            className="flex-1 uppercase"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setColorModalOpen(true)}
                          >
                            Buscar Color
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tipoVehiculoCapturado"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de Vehículo *</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="Ingrese el tipo de vehículo" 
                          className="uppercase"
                          onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tipoServicio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de Servicio</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccione tipo de servicio" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PÚBLICO">PÚBLICO</SelectItem>
                            <SelectItem value="PRIVADO">PRIVADO</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="propietarioVehiculo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Propietario del Vehículo</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="Nombre del propietario" 
                          className="uppercase"
                          onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="usoVehiculoCapturado"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Uso del Vehículo</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="Ingrese el uso del vehículo" 
                          className="uppercase"
                          onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Solo mostrar Año de Permiso si el tipo NO es placa */}
                {mostrarAnioPermiso && (
                  <FormField
                    control={form.control}
                    name="anioPermiso"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Año de Permiso</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="Ingrese el año de permiso"
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : null)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="lugarExpedicion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lugar de Expedición</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="Ej: TEPIC, NAYARIT" 
                          className="uppercase"
                          onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="idEstadoExpedicion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estado de Expedición</FormLabel>
                      <FormControl>
                        <Select
                          value={field.value ? String(field.value) : ""}
                          onValueChange={(val) => field.onChange(val ? parseInt(val) : null)}
                          disabled={isLoadingEstados}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={isLoadingEstados ? "Cargando..." : "Seleccione estado"} />
                          </SelectTrigger>
                          <SelectContent>
                            {estados.map((estado) => (
                              <SelectItem key={estado.idEstado} value={String(estado.idEstado)}>
                                {estado.nombreEstado}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Observaciones */}
              <FormField
                control={form.control}
                name="observaciones"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Observaciones</FormLabel>
                    <FormControl>
                      <textarea
                        {...field}
                        placeholder="Ingrese observaciones adicionales sobre el vehículo"
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        rows={3}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Botones */}
              <div className="flex gap-2 justify-end pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={isSubmitting}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting} variant="save">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Guardando...
                    </>
                  ) : vehiculoEdit?.idVehiculoInfraccion ? (
                    "Actualizar Vehículo"
                  ) : (
                    "Crear Vehículo"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Modal para seleccionar marca */}
      <BuscadorMarcaModal
        open={marcaModalOpen}
        onOpenChange={setMarcaModalOpen}
        onSelectMarca={handleSelectMarca}
        marcaSeleccionada={marcaSeleccionada || undefined}
        initialSearchText={marcaSearchText}
      />

      {/* Modal para seleccionar color */}
      <BuscadorColorModal
        open={colorModalOpen}
        onOpenChange={setColorModalOpen}
        onSelectColor={handleSelectColor}
        colorSeleccionado={colorSeleccionado || undefined}
      />
    </>
  );
}
