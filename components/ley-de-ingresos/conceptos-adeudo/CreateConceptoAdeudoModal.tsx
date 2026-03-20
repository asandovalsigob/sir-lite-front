"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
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

import { createConceptoAdeudo } from "@/actions/conceptosAdeudoActions";
import { conceptoAdeudoSchema, ConceptoAdeudoFormData } from "@/schemas/conceptosAdeudoSchema";
import { IGetTipoAdeudoResponse } from "@/interfaces/tiposAdeudoInterfaces";
import { IGetLeyIngresosResponse } from "@/interfaces/leyIngresosInterfaces";
import { IGetArticuloLeyResponse } from "@/interfaces/articulosLeyIngresosInterfaces";
import { IGetFundamentoLegalResponse } from "@/interfaces/fundamentosLegalesInterfaces";
import { useSession } from "next-auth/react";

interface CreateConceptoAdeudoModalProps {
  onSuccess: () => void;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  tiposAdeudo: IGetTipoAdeudoResponse[];
  leyes: IGetLeyIngresosResponse[];
  articulos: IGetArticuloLeyResponse[];
  fundamentos: IGetFundamentoLegalResponse[];
}

export function CreateConceptoAdeudoModal({
  onSuccess,
  isOpen: controlledIsOpen,
  onOpenChange: controlledOnOpenChange,
  tiposAdeudo,
  leyes,
  articulos,
  fundamentos,
}: CreateConceptoAdeudoModalProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { data: session } = useSession();

  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const setIsOpen = (open: boolean) => {
    if (controlledOnOpenChange) {
      controlledOnOpenChange(open);
    } else {
      setInternalIsOpen(open);
    }
  };

  // Validar que el input sea un número válido
  const isValidNumber = (value: string): boolean => {
    return /^\d+(\.\d{0,2})?$/.test(value) || value === '';
  };

  const form = useForm<ConceptoAdeudoFormData>({
    resolver: zodResolver(conceptoAdeudoSchema),
    defaultValues: {
      idTipoAdeudo: 0,
      idLeyIngresos: 0,
      idArticuloLey: 0,
      codigo: "",
      nombre: "",
      descripcion: "",
      // Por defecto usar el año actual
      periodoVigencia: new Date().getFullYear(),
      tipoCalculo: "",
      montoFijo: undefined,
      porcentaje: undefined,
      diasPrescripcion: 365,
      porcentajeRecargos: 0,
      idFundamentoLegal: 0,
    },
  });

  async function onSubmit(data: ConceptoAdeudoFormData) {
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
      const result = await createConceptoAdeudo({
        ...data,
        idUsuarioCreacion: session.user.id_user,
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

      form.reset();
      setIsOpen(false);
      onSuccess();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Crear Nuevo Concepto de Adeudo</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                            <p className="">{fundamento.codigo}</p>
                            <p className="text-wrap line-clamp-1">{fundamento.nombre}</p>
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
                      <Input placeholder="Ingrese el código" {...field} />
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
                      <Input placeholder="Ingrese el nombre del concepto" {...field} />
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
                    <Textarea placeholder="Ingrese la descripción del concepto" {...field} />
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
                    <FormLabel>Período Vigencia *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder={`Ingrese el año`}
                        {...field}
                        // mínimo aceptable
                        min={1900}
                        // permitir campo vacío (undefined) en lugar de 0
                        onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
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
                        <SelectItem value="fijo">Fijo</SelectItem>
                        <SelectItem value="porcentaje">Porcentaje</SelectItem>
                        <SelectItem value="unidad">Unidad</SelectItem>
                        <SelectItem value="uma">UMA</SelectItem>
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
                        type="number"
                        placeholder="Ingrese los días"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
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
                        type="number"
                        placeholder="Ingrese el porcentaje de recargos"
                        step="0.1"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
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
                          type="number"
                          placeholder="Ingrese el UMA mínimo"
                          step="0.1"
                          {...field}
                          onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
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
                          type="number"
                          placeholder="Ingrese el UMA máximo"
                          step="0.1"
                          {...field}
                          onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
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

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="save"
                onClick={() => setIsOpen(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Creando..." : "Crear Concepto"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
