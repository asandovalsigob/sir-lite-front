"use client"

import type React from "react"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  FileText,
  AlertCircle,
  User,
  MapPin,
  MessageSquare,
  Calendar,
  DollarSign,
  CheckCircle,
  XCircle,
  PieChart,
} from "lucide-react"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

// --- ESQUEMA PARA RETIRO (PROP) ---
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const retiroSchema = z.object({
  id: z.number(),
  folio: z.string(),
  infraccion: z.string(),
  oficial: z.string(),
  yarda: z.string(),
  estado: z.string(),
  fechaRetiro: z.string(),
  monto: z.number(),
  observaciones: z.string().optional(),
  fechaLiberacion: z.string().optional(),
  montoLiberacion: z.number().optional(),
})

// --- ESQUEMA PARA FORMULARIO (INDEPENDIENTE) ---
const formSchema = z.object({
  estado: z.string().min(1, "Selecciona un estado"),
  fechaRetiro: z.string().min(1, "Selecciona la fecha de retiro"),
  monto: z.number().min(0.01, "El monto debe ser mayor a 0"),
  observaciones: z.string().optional(),
})

type Retiro = z.infer<typeof retiroSchema>
type FormValues = z.infer<typeof formSchema>

interface RetiroDetalleModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  retiro: Retiro | null
  onSave: (data: Retiro) => void
}

export default function RetiroDetalleModal({ open, onOpenChange, retiro, onSave }: RetiroDetalleModalProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      estado: "",
      fechaRetiro: "",
      monto: 0,
      observaciones: "",
    },
  })

  // Validar que el input sea un número válido
  const isValidNumber = (value: string): boolean => {
    return /^\d+(\.\d{0,2})?$/.test(value) || value === '';
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = form

  // Actualiza valores del formulario cuando cambia el retiro seleccionado
  useEffect(() => {
    if (retiro) {
      reset({
        estado: retiro.estado,
        fechaRetiro: retiro.fechaRetiro,
        monto: retiro.monto,
        observaciones: retiro.observaciones || "",
      })
    }
  }, [retiro, reset])

  function formatCurrency(amount: number | undefined): string {
    if (!amount && amount !== 0) return "$ 0.00"
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
    }).format(amount)
  }

  function stringToDate(dateString: string | undefined): Date | undefined {
    if (!dateString) return undefined
    const [year, month, day] = dateString.split("-").map(Number)
    return new Date(year, month - 1, day)
  }

  function dateToString(date: Date | undefined): string {
    if (!date) return ""
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
  }

  function formatDateToSpanish(dateString: string | undefined): string {
    if (!dateString) return "Selecciona una fecha"
    const date = stringToDate(dateString)
    if (!date) return "Selecciona una fecha"

    const months = [
      "enero",
      "febrero",
      "marzo",
      "abril",
      "mayo",
      "junio",
      "julio",
      "agosto",
      "septiembre",
      "octubre",
      "noviembre",
      "diciembre",
    ]
    return `${date.getDate()} de ${months[date.getMonth()]} de ${date.getFullYear()}`
  }

  function onSubmit(values: FormValues) {
    if (!retiro) return
    const updatedRetiro: Retiro = {
      ...retiro,
      ...values,
    }
    onSave(updatedRetiro)
    onOpenChange(false)
  }

  function handleSaveLiberation() {
    if (!retiro) return
    const fechaLiberacion = new Date()
    const liberacionData: Retiro = {
      ...retiro,
      ...watch(),
      estado: "Liberado",
      fechaLiberacion: dateToString(fechaLiberacion),
      montoLiberacion: watch("monto"),
    }
    onSave(liberacionData)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-blue-500 to-blue-600 shadow-md">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl sm:text-2xl font-bold">Detalle del Retiro</DialogTitle>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Folio: <span className="font-semibold text-foreground">{retiro?.folio}</span>
                </p>
              </div>
            </div>
            {watch("estado") && (
              <Badge
                variant={watch("estado") === "Liberado" ? "default" : "secondary"}
                className={`
                  flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold shadow-sm
                  ${watch("estado") === "Liberado"
                    ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200"
                    : watch("estado") === "Remate"
                      ? "bg-rose-100 text-rose-700 hover:bg-rose-100 border-rose-200"
                      : "bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200"
                  }
                `}
              >
                {watch("estado") === "Liberado" ? (
                  <CheckCircle className="h-3.5 w-3.5" />
                ) : (
                  <XCircle className="h-3.5 w-3.5" />
                )}
                {watch("estado")}
              </Badge>
            )}
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-2">
          <div className="rounded-lg border bg-muted/40 p-4 sm:p-6">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
              <div className="h-1 w-1 rounded-full bg-muted-foreground" />
              Información General
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {retiro && (
                <>
                  <Field label="Folio" icon={<FileText className="h-4 w-4" />} value={retiro.folio} />
                  <Field label="Infracción" icon={<AlertCircle className="h-4 w-4" />} value={retiro.infraccion} />
                  <Field label="Oficial" icon={<User className="h-4 w-4" />} value={retiro.oficial} />
                  <Field label="Yarda" icon={<MapPin className="h-4 w-4" />} value={retiro.yarda} />
                </>
              )}
            </div>
          </div>

          <Card className="border-2 shadow-sm">
            <CardContent className="p-4 sm:p-6">
              <h3 className="text-sm font-bold text-foreground mb-5 flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                Datos del Retiro
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {/* ESTADO */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <PieChart className="h-4 w-4 text-muted-foreground" />
                    Estado
                    <span className="text-red-500">*</span>
                  </Label>
                  <Select value={watch("estado")} onValueChange={(v) => setValue("estado", v)}>
                    <SelectTrigger className="w-full h-11 border-2 hover:border-primary/50 transition-colors">
                      <SelectValue placeholder="Selecciona un estado" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Liberado">Liberado</SelectItem>
                      <SelectItem value="Remate">Remate</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.estado && (
                    <p className="text-xs text-red-600 font-medium flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.estado.message}
                    </p>
                  )}
                </div>

                {/* MONTO */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    Monto
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    placeholder="Ingrese el monto"
                    className="font-mono h-11 border-2 hover:border-primary/50 transition-colors text-right"
                    {...register("monto", { 
                      valueAsNumber: true,
                      onChange: (e) => {
                        if (isValidNumber(e.target.value)) {
                          register("monto").onChange(e);
                        }
                      }
                    })}
                  />
                  {watch("monto") > 0 && (
                    <p className="text-xs text-emerald-600 font-semibold mt-1.5">{formatCurrency(watch("monto"))}</p>
                  )}
                  {errors.monto && (
                    <p className="text-xs text-red-600 font-medium flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.monto.message}
                    </p>
                  )}
                </div>

                {/* FECHA RETIRO */}
                <div className="space-y-2 sm:col-span-2 lg:col-span-1">
                  <Label className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    Fecha de Retiro
                    <span className="text-red-500">*</span>
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full h-11 justify-start text-left font-normal border-2 hover:border-primary/50 transition-colors bg-transparent"
                      >
                        <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                        <span className={watch("fechaRetiro") ? "text-foreground" : "text-muted-foreground"}>
                          {watch("fechaRetiro") ? formatDateToSpanish(watch("fechaRetiro")) : "Selecciona una fecha"}
                        </span>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={stringToDate(watch("fechaRetiro"))}
                        onSelect={(date) => setValue("fechaRetiro", dateToString(date))}
                      />
                    </PopoverContent>
                  </Popover>
                  {errors.fechaRetiro && (
                    <p className="text-xs text-red-600 font-medium flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.fechaRetiro.message}
                    </p>
                  )}
                </div>

                {/* OBSERVACIONES */}
                <div className="sm:col-span-2 lg:col-span-3 space-y-2">
                  <Label className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                    Observaciones
                  </Label>
                  <Textarea
                    {...register("observaciones")}
                    placeholder="Escribe observaciones adicionales..."
                    className="min-h-[100px] resize-none border-2 hover:border-primary/50 transition-colors"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => onOpenChange(false)}
              className="w-full sm:w-auto order-3 sm:order-1 border-2"
            >
              Cancelar
            </Button>
            <Button type="submit" className="w-full sm:w-auto order-1 sm:order-2 shadow-sm">
              Guardar Cambios
            </Button>
            <Button
              type="button"
              onClick={handleSaveLiberation}
              className="w-full sm:w-auto order-2 sm:order-3 bg-emerald-600 hover:bg-emerald-700 shadow-sm"
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              Guardar Liberación
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function Field({ label, icon, value }: { label: string; icon: React.ReactNode; value: string }) {
  return (
    <div className="space-y-2 p-3 rounded-lg bg-background/60 border border-border/50">
      <Label className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {icon} {label}
      </Label>
      <p className="text-sm font-semibold text-foreground leading-relaxed">{value}</p>
    </div>
  )
}
