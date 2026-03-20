"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { updateConceptoAdeudo } from "@/actions/conceptosAdeudoActions";
import { conceptoAdeudoEditSchema, ConceptoAdeudoEditFormData } from "@/schemas/conceptosAdeudoSchema";
import { IGetConceptoAdeudoResponse } from "@/interfaces/conceptosAdeudoInterfaces";
import { IGetTipoAdeudoResponse } from "@/interfaces/tiposAdeudoInterfaces";
import { IGetLeyIngresosResponse } from "@/interfaces/leyIngresosInterfaces";
import { IGetArticuloLeyResponse } from "@/interfaces/articulosLeyIngresosInterfaces";
import { IGetFundamentoLegalResponse } from "@/interfaces/fundamentosLegalesInterfaces";
import { useSession } from "next-auth/react";

interface EditConceptoAdeudoModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  concepto: IGetConceptoAdeudoResponse;
  onSuccess: () => void;
  tiposAdeudo: IGetTipoAdeudoResponse[];
  leyes: IGetLeyIngresosResponse[];
  articulos: IGetArticuloLeyResponse[];
  fundamentos: IGetFundamentoLegalResponse[];
}

export function EditConceptoAdeudoModal({
  isOpen,
  onOpenChange,
  concepto,
  onSuccess,
  tiposAdeudo,
  leyes,
  articulos,
  fundamentos,
}: EditConceptoAdeudoModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { data: session } = useSession();

  // Validar que el input sea un número válido
  const isValidNumber = (value: string): boolean => {
    return /^\d+(\.\d{0,2})?$/.test(value) || value === '';
  };

  const form = useForm<ConceptoAdeudoEditFormData>({
    resolver: zodResolver(conceptoAdeudoEditSchema),
    defaultValues: {
      idTipoAdeudo: concepto.idTipoAdeudo,
      idLeyIngresos: concepto.idLeyIngresos,
      idArticuloLey: concepto.idArticuloLey,
      codigo: concepto.codigo,
      nombre: concepto.nombre,
      descripcion: concepto.descripcion,
      periodoVigencia: concepto.periodoVigencia,
      tipoCalculo: concepto.tipoCalculo,
      montoFijo: concepto.montoFijo,
      porcentaje: concepto.porcentaje,
      diasPrescripcion: concepto.diasPrescripcion,
      porcentajeRecargos: concepto.porcentajeRecargos,
      umaMinimo: concepto.umaMinimo,
      umaMaximo: concepto.umaMaximo,
      es_capturable: concepto.es_capturable,
      idFundamentoLegal: concepto.idFundamentoLegal,
      vigente: concepto.vigente,
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset({
        idTipoAdeudo: concepto.idTipoAdeudo,
        idLeyIngresos: concepto.idLeyIngresos,
        idArticuloLey: concepto.idArticuloLey,
        codigo: concepto.codigo,
        nombre: concepto.nombre,
        descripcion: concepto.descripcion,
        periodoVigencia: concepto.periodoVigencia,
        tipoCalculo: concepto.tipoCalculo,
        montoFijo: concepto.montoFijo,
        porcentaje: concepto.porcentaje,
        diasPrescripcion: concepto.diasPrescripcion,
        porcentajeRecargos: concepto.porcentajeRecargos,
        umaMinimo: concepto.umaMinimo,
        umaMaximo: concepto.umaMaximo,
        es_capturable: concepto.es_capturable,
        idFundamentoLegal: concepto.idFundamentoLegal,
        vigente: concepto.vigente,
      });
    }
  }, [isOpen, concepto, form]);

  async function onSubmit(data: ConceptoAdeudoEditFormData) {
    if (!session?.user?.id_user) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo obtener la información del usuario",
      });
      return;
    }

    setIsLoading(true);
    try {
      const result = await updateConceptoAdeudo(String(concepto.idConcepto), {
        ...data,
        idUsuarioUltimaActualizacion: session.user.id_user,
      });

      if (result.error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: result.message,
        });
        return;
      }

      toast({
        title: "Éxito",
        description: result.message,
      });

      onOpenChange(false);
      onSuccess();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex justify-between items-center">
            <DialogTitle>Editar Concepto de Adeudo</DialogTitle>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                variant="save"
                form="edit-concepto-adeudo-form"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Actualizando...
                  </>
                ) : (
                  "Actualizar"
                )}
              </Button>
            </div>
          </div>
        </DialogHeader>
        <Form {...form}>
          <form id="edit-concepto-adeudo-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="idTipoAdeudo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Adeudo *</FormLabel>
                    <Select onValueChange={(value) => field.onChange(Number(value))} defaultValue={String(field.value)}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar tipo..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {tiposAdeudo.map((tipo) => (
                          <SelectItem key={tipo.idTipoAdeudo} value={String(tipo.idTipoAdeudo)}>
                            {tipo.nombre}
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
                name="idLeyIngresos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ley de Ingresos *</FormLabel>
                    <Select onValueChange={(value) => field.onChange(Number(value))} defaultValue={String(field.value)}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar ley..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {leyes.map((ley) => (
                          <SelectItem key={ley.idLeyIngresos} value={String(ley.idLeyIngresos)}>
                            {ley.numeroLey} ({ley.anioVigencia})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="idArticuloLey"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Artículo de Ley *</FormLabel>
                    <Select onValueChange={(value) => field.onChange(Number(value))} defaultValue={String(field.value)}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar artículo..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {articulos.map((articulo) => (
                          <SelectItem key={articulo.idArticuloLey} value={String(articulo.idArticuloLey)}>
                            Art. {articulo.numeroArticulo} - {articulo.titulo}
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
                name="idFundamentoLegal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fundamento Legal *</FormLabel>
                    <Select onValueChange={(value) => field.onChange(Number(value))} defaultValue={String(field.value)}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar fundamento..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {fundamentos.map((fundamento) => (
                          <SelectItem key={fundamento.idFundamento} value={String(fundamento.idFundamento)}>
                            <p>{fundamento.codigo} </p>
                            <p className="text-wrap line-clamp-1"> - {fundamento.nombre}</p>

                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="codigo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Código *</FormLabel>
                    <FormControl>
                      <Input placeholder="CONCEPTO-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nombre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre *</FormLabel>
                    <FormControl>
                      <Input placeholder="Nombre del concepto" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="descripcion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Descripción del concepto..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="periodoVigencia"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Período Vigencia (meses) *</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Ingrese el período en meses"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) => {
                          if (isValidNumber(e.target.value)) {
                            field.onChange(e.target.value ? parseInt(e.target.value) : 0);
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tipoCalculo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo Cálculo *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="FIJO">Fijo</SelectItem>
                        <SelectItem value="PORCENTAJE">Porcentaje</SelectItem>
                        <SelectItem value="MIXTO">Mixto</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="montoFijo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monto Fijo</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Ingrese el monto fijo"
                        className="text-right font-mono"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) => {
                          if (isValidNumber(e.target.value)) {
                            field.onChange(e.target.value ? parseFloat(e.target.value) : undefined);
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="diasPrescripcion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Días Prescripción</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="365 (solo números)"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) => {
                          if (isValidNumber(e.target.value)) {
                            field.onChange(e.target.value ? parseInt(e.target.value) : 0);
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="porcentajeRecargos"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>% Recargos</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="0.00 (solo números)"
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) => {
                          if (isValidNumber(e.target.value)) {
                            field.onChange(e.target.value ? parseFloat(e.target.value) : 0);
                          }
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* =============== SECCIÓN DE UMA ================= */}
            <div className="border-t pt-4">
              <h3 className="text-sm font-semibold mb-4">Configuración de UMA</h3>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="umaMinimo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>UMA Mínimo</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="1.0 (solo números)"
                          {...field}
                          onChange={(e) => {
                            if (isValidNumber(e.target.value)) {
                              field.onChange(e.target.value ? parseFloat(e.target.value) : null);
                            }
                          }}
                          value={field.value ?? ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="umaMaximo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>UMA Máximo</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="5.0 (solo números)"
                          {...field}
                          onChange={(e) => {
                            if (isValidNumber(e.target.value)) {
                              field.onChange(e.target.value ? parseFloat(e.target.value) : null);
                            }
                          }}
                          value={field.value ?? ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="es_capturable"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2 mt-4">
                    <FormControl>
                      <input
                        type="checkbox"
                        checked={field.value ?? false}
                        onChange={field.onChange}
                        className="w-4 h-4"
                      />
                    </FormControl>
                    <FormLabel className="mb-0">¿Es Capturable?</FormLabel>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
