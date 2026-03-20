"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Hash, User, Users, X, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

import { createOficial } from "@/actions/oficialessActions";
import { oficialSchema, OficialFormData } from "@/schemas/vehicular/oficialSchema";
import { BuscadorUsuarioModal } from "./BuscadorUsuarioModal";
import { IUsuarioActivo } from "@/interfaces/usuarioActivoInterface";

interface CreateOficialModalProps {
  onSuccess: () => void;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CreateOficialModal({ 
  onSuccess, 
  isOpen: controlledIsOpen,
  onOpenChange: controlledOnOpenChange,
}: CreateOficialModalProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState<IUsuarioActivo | null>(null);
  const [modalUsuarioOpen, setModalUsuarioOpen] = useState(false);
  const { toast } = useToast();

  // Usar props controladas si existen, sino usar estado interno
  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const setIsOpen = controlledOnOpenChange || setInternalIsOpen;

  const form = useForm<OficialFormData>({
    resolver: zodResolver(oficialSchema),
    defaultValues: {
      numeroOficial: "",
      nombre: "",
      apellidoPaterno: "",
      apellidoMaterno: "",
      activo: true,
      idUsuario: undefined,
    },
  });

  function handleSeleccionarUsuario(usuario: IUsuarioActivo) {
    setUsuarioSeleccionado(usuario);
    form.setValue("idUsuario", usuario.id_usuario);
  }

  function handleLimpiarUsuario() {
    setUsuarioSeleccionado(null);
    form.setValue("idUsuario", undefined);
  }

  // Resetear usuario seleccionado al cerrar el modal
  useEffect(() => {
    if (!isOpen) {
      setUsuarioSeleccionado(null);
    }
  }, [isOpen]);

  async function onSubmit(data: OficialFormData) {
    setIsLoading(true);
    try {
      const result = await createOficial(data);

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
      setUsuarioSeleccionado(null);
      setIsOpen(false);
      onSuccess();
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {controlledIsOpen === undefined && (
        <DialogTrigger asChild>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Nuevo Oficial
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Crear Nuevo Oficial
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="numeroOficial"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Hash className="h-4 w-4" />
                    Número de Oficial
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Ingresa el número de oficial" {...field} />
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
                  <FormLabel className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Nombre
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Ingresa el nombre" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="apellidoPaterno"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Apellido Paterno
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Ingresa el apellido paterno" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="apellidoMaterno"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Apellido Materno
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Ingresa el apellido materno" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Buscador de Usuario */}
            <div className="space-y-3">
              <FormLabel className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Vincular a Usuario del Sistema (Opcional)
              </FormLabel>
              
              <div className="space-y-3">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setModalUsuarioOpen(true)}
                >
                  <Search className="mr-2 h-4 w-4" />
                  {usuarioSeleccionado 
                    ? `${usuarioSeleccionado.nombre} ${usuarioSeleccionado.apellido_paterno}` 
                    : "Buscar usuario del sistema"}
                </Button>

                {usuarioSeleccionado && (
                  <Card className="p-3 bg-primary/5 border-primary/20">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className="font-mono text-xs">
                            {usuarioSeleccionado.numero_empleado}
                          </Badge>
                          <p className="font-medium text-sm truncate">
                            {usuarioSeleccionado.nombre} {usuarioSeleccionado.apellido_paterno} {usuarioSeleccionado.apellido_materno}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {usuarioSeleccionado.nombre_usuario} • {usuarioSeleccionado.email}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleLimpiarUsuario}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                )}
              </div>
            </div>

            <FormField
              control={form.control}
              name="activo"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <FormLabel className="cursor-pointer">Oficial Activo</FormLabel>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="save"
                onClick={() => setIsOpen(false)}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Creando..." : "Crear"}
              </Button>
            </div>
          </form>
        </Form>

        {/* Modal de búsqueda de usuarios */}
        <BuscadorUsuarioModal
          open={modalUsuarioOpen}
          onOpenChange={setModalUsuarioOpen}
          onSelectUsuario={handleSeleccionarUsuario}
          usuarioSeleccionado={usuarioSeleccionado}
        />
      </DialogContent>
    </Dialog>
  );
}
