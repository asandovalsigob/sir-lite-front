'use client';

import { getRolById, getRolCategorias, getRolesDepartamentos, getRolesNiveles, updateRol } from '@/actions/rolActions';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { IUpdateRol } from '@/interfaces/rolInterfaces';
import { RolFormData, rolSchema } from '@/schemas/rolSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Shield } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { RolePermissionsModal } from './RolePermissionsModal';
import { useMutation, useQuery } from '@tanstack/react-query';

interface EditRoleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roleId: number | null;
}

export const EditRoleModal = ({ open, onOpenChange, roleId }: EditRoleModalProps) => {
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [isNewCategoria, setIsNewCategoria] = useState(false);
  const [isNewNivel, setIsNewNivel] = useState(false);
  const [isNewDepartamento, setIsNewDepartamento] = useState(false);
  const { toast } = useToast();

  const form = useForm<RolFormData>({
    resolver: zodResolver(rolSchema),
    defaultValues: {
      codigo: '',
      nombre: '',
      descripcion: '',
      categoria: '',
      nivel: '',
      departamento: '',
      prioridad_orden: 1,
      es_rol_principal: false,
      puede_ser_por_defecto: false,
      requiere_aprobacion: false,
      limites_generales: {},
      activo: true,
    },
  });

  const { data: roleData, isLoading: isLoadingRole } = useQuery({
    queryKey: ['rol', roleId],
    queryFn: async () => {
      if (!roleId) throw new Error('ID de rol no válido');
      const response = await getRolById(roleId);
      if (response.error || !response.data) {
        throw new Error(response.message);
      }
      return response.data;
    },
    enabled: open && roleId !== null,
  });

  const { data: categoriasData } = useQuery({
    queryKey: ['rol-categorias'],
    queryFn: async () => {
      const result = await getRolCategorias();
      if (result.error) throw new Error(result.message);
      return result.data ?? [];
    },
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });

  const { data: departamentosData } = useQuery({
    queryKey: ['rol-departamentos'],
    queryFn: async () => {
      const result = await getRolesDepartamentos();
      if (result.error) throw new Error(result.message);
      return result.data ?? [];
    },
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });

  const { data: nivelesData } = useQuery({
    queryKey: ['rol-niveles'],
    queryFn: async () => {
      const result = await getRolesNiveles();
      if (result.error) throw new Error(result.message);
      return result.data ?? [];
    },
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });

  const categorias = categoriasData ?? [];
  const departamentos = departamentosData ?? [];
  const niveles = nivelesData ?? [];

  useEffect(() => {
    if (roleData) {
      form.reset({
        codigo: roleData.codigo,
        nombre: roleData.nombre,
        descripcion: roleData.descripcion || '',
        categoria: roleData.categoria || '',
        nivel: roleData.nivel || '',
        departamento: roleData.departamento || '',
        prioridad_orden: roleData.prioridad_orden,
        es_rol_principal: roleData.es_rol_principal,
        puede_ser_por_defecto: roleData.puede_ser_por_defecto,
        requiere_aprobacion: roleData.requiere_aprobacion,
        limites_generales: roleData.limites_generales || {},
        activo: roleData.activo,
      });
    }
  }, [roleData, form]);

  const resetModal = () => {
    setIsNewCategoria(false);
    setIsNewNivel(false);
    setIsNewDepartamento(false);
    form.reset();
  };

  const updateMutation = useMutation({
    mutationFn: async (data: RolFormData) => {
      if (!roleId || !roleData) {
        throw new Error('ID de rol no válido');
      }

      const updateData: IUpdateRol = {
        id_rol: roleId,
        ...data,
      };

      const response = await updateRol(updateData);

      if (response.error) {
        throw new Error(response.message);
      }

      return response;
    },
    onSuccess: (result) => {
      toast({
        title: 'Rol actualizado',
        description: result.message,
      });
      onOpenChange(false);
      setShowPermissionsModal(true);
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'No se pudo actualizar el rol',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (data: RolFormData) => {
    updateMutation.mutate(data);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!updateMutation.isPending) {
      onOpenChange(newOpen);
      if (!newOpen) {
        resetModal();
      }
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex justify-between items-center">
              <div>
                <DialogTitle className="flex items-center">
                  <div className="bg-amber-100 p-2 rounded-lg mr-3">
                    <Shield className="w-5 h-5 text-amber-700" />
                  </div>
                  Editar Rol
                  {roleData && (
                    <span className="ml-2 text-sm font-normal text-muted-foreground">
                      - {roleData.nombre}
                    </span>
                  )}
                </DialogTitle>
                <DialogDescription>
                  Modifique la información básica del rol.
                </DialogDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOpenChange(false)}
                  disabled={updateMutation.isPending || isLoadingRole}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={updateMutation.isPending || isLoadingRole}
                  variant="save"
                  form="edit-role-form"
                >
                  {updateMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Actualizando...
                    </>
                  ) : (
                    "Continuar"
                  )}
                </Button>
              </div>
            </div>
          </DialogHeader>

          <Form {...form}>
            <form id="edit-role-form" onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="codigo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Código</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Ingrese el código del rol"
                          {...field}
                          onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                        />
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
                      <FormLabel>Nombre</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Ingrese el nombre del rol"
                          {...field}
                          onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                        />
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
                      <Textarea
                        placeholder="Descripción del rol..."
                        {...field}
                        onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="categoria"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categoría</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          if (value === '__new__') {
                            setIsNewCategoria(true);
                            field.onChange('');
                          } else {
                            setIsNewCategoria(false);
                            field.onChange(value.toUpperCase());
                          }
                        }}
                        value={isNewCategoria ? '__new__' : field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Seleccionar categoría" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="__new__">Crear nueva categoría...</SelectItem>
                          {categorias.map((categoria) => (
                            <SelectItem key={categoria} value={categoria}>
                              {categoria}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {isNewCategoria && (
                        <Input
                          placeholder="Ingrese nueva categoría"
                          onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                          style={{ textTransform: 'uppercase' }}
                          className="mt-2"
                        />
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nivel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nivel</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          if (value === '__new__') {
                            setIsNewNivel(true);
                            field.onChange('');
                          } else {
                            setIsNewNivel(false);
                            field.onChange(value.toUpperCase());
                          }
                        }}
                        value={isNewNivel ? '__new__' : field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Seleccionar nivel" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="__new__">Crear nuevo nivel...</SelectItem>
                          {niveles.map((nivel) => (
                            <SelectItem key={nivel} value={nivel}>
                              {nivel}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {isNewNivel && (
                        <Input
                          placeholder="Ingrese nuevo nivel"
                          onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                          style={{ textTransform: 'uppercase' }}
                          className="mt-2"
                        />
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="departamento"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Departamento</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          if (value === '__new__') {
                            setIsNewDepartamento(true);
                            field.onChange('');
                          } else {
                            setIsNewDepartamento(false);
                            field.onChange(value.toUpperCase());
                          }
                        }}
                        value={isNewDepartamento ? '__new__' : field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Seleccionar departamento" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="__new__">Crear nuevo departamento...</SelectItem>
                          {departamentos.map((departamento) => (
                            <SelectItem key={departamento} value={departamento}>
                              {departamento}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {isNewDepartamento && (
                        <Input
                          placeholder="Ingrese nuevo departamento"
                          onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                          style={{ textTransform: 'uppercase' }}
                          className="mt-2"
                        />
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="prioridad_orden"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prioridad/Orden</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormDescription>
                      Número que determina la jerarquía del rol (menor número = mayor prioridad)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="es_rol_principal"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-4 border rounded-md">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>¿Es rol principal?</FormLabel>
                        <FormDescription>
                          Este rol es considerado principal en la organización
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="puede_ser_por_defecto"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-4 border rounded-md">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>¿Puede ser por defecto?</FormLabel>
                        <FormDescription>
                          Puede asignarse como rol predeterminado a usuarios
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="requiere_aprobacion"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-4 border rounded-md">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>¿Requiere aprobación?</FormLabel>
                        <FormDescription>
                          Las acciones de este rol requieren aprobación superior
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="activo"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-4 border rounded-md">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>¿Activo?</FormLabel>
                        <FormDescription>
                          El rol está activo y disponible para asignación
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />
              </div>

            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {roleData && (
        <RolePermissionsModal
          open={showPermissionsModal}
          onOpenChange={setShowPermissionsModal}
          role={roleData}
        />
      )}
    </>
  );
}