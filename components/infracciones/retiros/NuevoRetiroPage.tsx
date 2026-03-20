"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useRouter } from "next/navigation"
import { FileText, UserCheck, Package, ArrowLeft, Save, ExternalLink, Search, Loader2 } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { IGetObjetoRetiroResponse } from "@/interfaces/objetoRetiroInterfaces"
import { IGetFundamentoLegalResponse } from "@/interfaces/fundamentosLegalesInterfaces"
import { IGetYardaResponse } from "@/interfaces/yardas/yardasInterface"
import { BuscadorOficialModal, OficialSeleccionado } from "./BuscadorOficialModal"
import { DatePickerField } from "@/components/shared/DatePickerField"
import { createRetiro } from "@/actions/retirosActions"
import { getInfraccionByFolio } from "@/actions/infraccionesActions"
import { toast } from "sonner"
import { useSession } from "next-auth/react"
import { IGetEstadoRetiroResponse } from "@/interfaces/estadosRetiroInterfaces"

const retiroSchema = z
  .object({
    folio: z.string().min(1, "El folio es requerido"),
    objetoRetiroId: z.number().min(1, "Debe seleccionar un tipo de detención"),
    fundamentoLegalId: z.number().min(1, "Debe seleccionar un fundamento legal"),
    fechaRetiro: z.string().min(1, "La fecha de detención es requerida"),
    oficialId: z.number().min(1, "Debe seleccionar un oficial responsable"),
    yardaId: z.number().optional(),
    fechaIngresoYarda: z.string().optional(),
    numeroGuia: z.string().optional(),
    estadoBienes: z.string().min(1, "El estado de bienes es requerido"),
    inventario: z.string().min(1, "El inventario es requerido"),
    observaciones: z.string().optional(),
    nombreResponsable: z.string().optional(),
    lugarAlmacenamiento: z.string().optional(),
  })
  .refine(
    () => {
      // La validación condicional se realiza en el onSubmit
      // ya que necesitamos acceso a objetosAgrupados
      return true
    },
    {
      message: "Complete los campos requeridos según el tipo de detención",
      path: ["objetoRetiroId"],
    },
  )

type RetiroFormData = z.infer<typeof retiroSchema>

type Props = {
  infraccionFolio?: string
  infraccionId: string
  objetosRetiro: IGetObjetoRetiroResponse[]
  fundamentosLegales: IGetFundamentoLegalResponse[]
  yardas: IGetYardaResponse[]
  estadosRetiro: IGetEstadoRetiroResponse[]
}

export default function NuevoRetiroPage({ infraccionFolio, infraccionId, objetosRetiro, fundamentosLegales, yardas, estadosRetiro }: Props) {
  // console.log("🚀 ~ NuevoRetiroPage ~ objetosRetiro:", objetosRetiro)
  const router = useRouter()
  const { data: session } = useSession()
  const [modalOficialOpen, setModalOficialOpen] = useState(false)
  const [oficialSeleccionado, setOficialSeleccionado] = useState<OficialSeleccionado | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const portalURL = process.env.NEXT_PUBLIC_PORTAL_URL

  const form = useForm<RetiroFormData>({
    resolver: zodResolver(retiroSchema),
    defaultValues: {
      folio: infraccionFolio || "R-" + String(Math.floor(Math.random() * 900) + 100),
      objetoRetiroId: undefined,
      fundamentoLegalId: undefined,
      fechaRetiro: "",
      oficialId: undefined,
      yardaId: undefined,
      fechaIngresoYarda: "",
      numeroGuia: "",
      estadoBienes: "",
      inventario: "",
      observaciones: "",
      nombreResponsable: "",
      lugarAlmacenamiento: "",
    },
  })

  // Obtener el objeto retiro seleccionado
  const objetoRetiroId = form.watch("objetoRetiroId")
  const objetoSeleccionado = objetosRetiro.find(obj => obj.idObjetoRetiro === objetoRetiroId)

  // Propiedades dinámicas del objeto seleccionado
  const requiereYarda = objetoSeleccionado?.requiereYarda ?? false
  const requiereGrua = objetoSeleccionado?.requiereGrua ?? false
  const requiereInventario = objetoSeleccionado?.requiereInventario ?? false

  const handleSelectOficial = (oficial: OficialSeleccionado) => {
    form.setValue("oficialId", oficial.idOficial)
    setOficialSeleccionado(oficial)
  }

  const onSubmit = async (data: RetiroFormData) => {
    if (!session?.user?.id_user) {
      toast.error("Error de sesión")
      return
    }

    // Convertir infraccionId a número
    let infraccionIdNumber = Number(infraccionId)
    
    // Si infraccionId no es válido, consultar por folio
    if (!Number.isFinite(infraccionIdNumber) || infraccionIdNumber <= 0) {
      console.log("📋 idInfraccion inválido, consultando por folio:", data.folio)
      
      const resultado = await getInfraccionByFolio(data.folio)
      
      if (resultado.error || !resultado.data?.idInfraccion) {
        toast.error(resultado.message || "No se pudo obtener la infracción")
        return
      }
      
      infraccionIdNumber = resultado.data.idInfraccion
      console.log("✅ idInfraccion obtenido del folio:", infraccionIdNumber)
    }

    // Convertir idUsuario a número
    const idUserNumber = Number(session.user.id_user)
    if (!Number.isFinite(idUserNumber) || idUserNumber <= 0) {
      toast.error("ID de usuario inválido")
      return
    }

    // Validar campos condicionales según las propiedades del objeto seleccionado
    const camposFaltantes: string[] = []
    
    if (requiereYarda && !data.yardaId) {
      form.setError("yardaId", { message: "La yarda es requerida" })
      camposFaltantes.push("Yarda de Almacenamiento")
    }
    if (requiereYarda && !data.fechaIngresoYarda) {
      form.setError("fechaIngresoYarda", { message: "La fecha de ingreso es requerida" })
      camposFaltantes.push("Fecha de Ingreso a Yarda")
    }
    if (requiereGrua && !data.numeroGuia) {
      form.setError("numeroGuia", { message: "El número de guía es requerido" })
      camposFaltantes.push("Número de Guía de Grúa")
    }
    if (requiereInventario && !data.inventario) {
      form.setError("inventario", { message: "El inventario es requerido" })
      camposFaltantes.push("Inventario de Bienes")
    }
    if (!requiereYarda && !requiereGrua && !data.lugarAlmacenamiento) {
      form.setError("lugarAlmacenamiento", { message: "El lugar de almacenamiento es requerido" })
      camposFaltantes.push("Lugar de Almacenamiento")
    }

    if (camposFaltantes.length > 0) {
      toast.error("Campos incompletos", {
        description: `Por favor complete: ${camposFaltantes.join(", ")}`
      })
      return
    }

    setIsSubmitting(true)
    try {
      // Buscar el estado "RETIRADO" en el array de estadosRetiro
      const estadoRetirado = estadosRetiro.find(e => e.codigo.toUpperCase() === "RETIRADO")
      const idEstadoRetiroDefault = estadoRetirado?.idEstadoRetiro ?? 2

      const payloadData = {
        folioRetiro: data.folio,
        idInfraccion: infraccionIdNumber,
        idObjetoRetiro: data.objetoRetiroId,
        idFundamentoLegal: data.fundamentoLegalId,
        fechaRetiro: data.fechaRetiro, // Ya viene en formato ISO desde DatePickerField
        idOficialRetiro: data.oficialId,
        estadoBienes: data.estadoBienes,
        inventarioBienes: data.inventario,
        observacionesRetiro: data.observaciones || "",
        idEstadoRetiro: idEstadoRetiroDefault,
        // Nota: yarda, grúa y campos relacionados siempre se envían como nulos
        // No hay catálogo de grúa ni yarda disponible actualmente
        idYarda: null,
        fechaIngresoYarda: null,
        idGrua: null,
        numeroGuiaGrua: null,
        nombreResponsableVehiculo: null,
        idUsuarioCreacion: idUserNumber,
      };

      console.log(`📋 Payload de retiro:`, JSON.stringify(payloadData, null, 2));

      const result = await createRetiro(payloadData)

      if (result.error) {
        toast.error(result.message || "Error al crear la detención")
      } else {
        toast.success("✅ Garantía registrada correctamente")
        router.push("/infracciones/retiros")
      }
    } catch (error) {
      toast.error("Error al procesar la solicitud")
      console.error("❌ Error:", error)
    } finally {
      setIsSubmitting(false)
    }
  }


  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Header Section */}
          <div className="bg-linear-to-r from-slate-50 to-slate-100 border-b border-slate-200 px-6 py-6 sm:px-8 sm:py-8">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  Nueva Detención de vehiculos/garantias
                </h1>
                <p className="text-sm text-slate-600">Captura la información de la Detención de vehiculos/garantias</p>
              </div>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/infracciones/retiros")}
                  className="gap-2"
                  disabled={isSubmitting}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Cancelar
                </Button>
                <Button onClick={form.handleSubmit(onSubmit)} className="gap-2" variant={"save"} disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Guardar
                    </>
                  )}
                </Button>
              </div>
            </div>
            <div >
              {/* Link directo a la Infraccion (Portal externo) */}
              <Link
                href={`${portalURL}/resultados?id=${infraccionFolio}`}
                target="_blank"
              >
                <Badge className="mt-4 px-3 py-1.5 rounded-md inline-flex items-center gap-2 bg-blue-100 border border-blue-400 text-blue-500">
                  <ExternalLink className="h-4 w-4" /> Ver Infracción <span className="font-mono">{infraccionFolio}</span>
                </Badge>
              </Link>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 sm:p-8">
              <div className="space-y-10">
                {/* Información Básica */}
                <section>
                  <div className="flex items-center gap-2 mb-6 pb-3 border-b border-slate-200">
                    <div className="p-2 bg-accent/10 rounded-lg">
                      <FileText className="h-5 w-5 text-accent" />
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900">Información Básica</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6  items-start">
                    <FormField
                      control={form.control}
                      name="folio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Folio de la Infracción</FormLabel>
                          <FormControl>
                            <div>
                              <Input {...field} readOnly className="hidden" />
                              <p className="text-slate-900 font-mono border-2 border-gray-500 rounded-md py-1 px-2">
                                {field.value}
                              </p>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="objetoRetiroId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tipo</FormLabel>
                          <Select onValueChange={(value) => field.onChange(Number(value))} defaultValue={field.value?.toString()}>
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Seleccione el tipo" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {objetosRetiro.map((obj) => (
                                <SelectItem key={obj.idObjetoRetiro} value={String(obj.idObjetoRetiro)}>
                                  {obj.nombre}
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
                      name="fundamentoLegalId"
                      render={({ field }) => (
                        <FormItem >
                          <FormLabel>Fundamento Legal</FormLabel>
                          <Select onValueChange={(value) => field.onChange(Number(value))} defaultValue={field.value?.toString()}>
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
                          <FormLabel>Fecha de la Detención</FormLabel>
                          <FormControl>
                            <DatePickerField
                              value={field.value}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </section>

                {/* Personal y Ubicación */}
                <section>
                  <div className="flex items-center gap-2 mb-6 pb-3 border-b border-slate-200">
                    <div className="p-2 bg-accent/10 rounded-lg">
                      <UserCheck className="h-5 w-5 text-accent" />
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900">Personal y Ubicación</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
                    <div className="space-y-2">
                      <FormLabel>Oficial Responsable</FormLabel>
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
                      {!oficialSeleccionado && form.formState.errors.oficialId && (
                        <p className="text-sm font-medium text-destructive">
                          {form.formState.errors.oficialId?.message}
                        </p>
                      )}
                    </div>

                    {/* Modal de búsqueda de oficiales */}
                    <BuscadorOficialModal
                      open={modalOficialOpen}
                      onOpenChange={setModalOficialOpen}
                      onSelectOficial={handleSelectOficial}
                      oficialSeleccionado={oficialSeleccionado || undefined}
                    />

                    {/* Mostrar tarjeta del oficial seleccionado */}
                    {oficialSeleccionado && (
                      <Card className="md:col-span-2 lg:col-span-2 p-3 bg-primary/5 border-primary/20">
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
                              setOficialSeleccionado(null)
                              form.setValue("oficialId", 0)
                            }}
                          >
                            ✕
                          </Button>
                        </div>
                      </Card>
                    )}

                    {requiereYarda && (
                      <>
                        <FormField
                          control={form.control}
                          name="yardaId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Corralón de Almacenamiento</FormLabel>
                              <Select onValueChange={(value) => field.onChange(Number(value))} defaultValue={field.value?.toString()}>
                                <FormControl>
                                  <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Seleccione el corralón" />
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

                        <FormField
                          control={form.control}
                          name="fechaIngresoYarda"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Fecha de Ingreso a Yarda</FormLabel>
                              <FormControl>
                                <DatePickerField
                                  value={field.value}
                                  onChange={field.onChange}
                                  onBlur={field.onBlur}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </>
                    )}

                    {!requiereYarda && !requiereGrua && (
                      <FormField
                        control={form.control}
                        name="lugarAlmacenamiento"
                        render={({ field }) => (
                          <FormItem className="md:col-span-2">
                            <FormLabel>Lugar de Almacenamiento</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Lugar donde se almacenará el objeto" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>
                </section>

                {/* Detalles del Vehículo / Objeto */}
                <section>
                  <div className="flex items-center gap-2 mb-6 pb-3 border-b border-slate-200">
                    <div className="p-2 bg-accent/10 rounded-lg">
                      <Package className="h-5 w-5 text-accent" />
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      {requiereYarda || requiereGrua ? "Detalles del Vehículo y Traslado" : "Detalles del Objeto Retirado"}
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6  items-start">
                    {requiereGrua && (
                      <FormField
                        control={form.control}
                        name="numeroGuia"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Número de Guía de Grúa</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Ej: GR-2024-001" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    <FormField
                      control={form.control}
                      name="estadoBienes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Estado de Bienes</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Ej: Bueno, Regular, Malo" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="inventario"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Inventario de Bienes</FormLabel>
                          <FormControl>
                            <Textarea
                              {...field}
                              placeholder="Describa los bienes encontrados o retirados..."
                              rows={4}
                              className="resize-none"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="observaciones"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Observaciones</FormLabel>
                          <FormControl>
                            <Textarea
                              {...field}
                              placeholder="Agregue cualquier observación adicional..."
                              rows={4}
                              className="resize-none"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </section>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div >
  )
}
