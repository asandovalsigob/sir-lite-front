'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Shield, Plus, ArrowLeft, ArrowRight, Key } from 'lucide-react';
import { ButtonLoader } from '@/components/shared/Loaders';
import { zodResolver } from '@hookform/resolvers/zod';
import { RolFormData, rolSchema } from '@/schemas/rolSchema';
import { createRol, getRolCategorias, getRolesDepartamentos, getRolesNiveles } from '@/actions/rolActions';
import { useToast } from '@/components/ui/use-toast';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RolePermissionsModal } from './RolePermissionsModal';
import { IRol } from '@/interfaces/rolInterfaces';
import { Label } from '@/components/ui/label';

export const CreateRoleModal = () => {
  const [open, setOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [createdRole, setCreatedRole] = useState<IRol | null>(null);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [isNewCategoria, setIsNewCategoria] = useState(false);
  const [isNewNivel, setIsNewNivel] = useState(false);
  const [isNewDepartamento, setIsNewDepartamento] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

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

  const createMutation = useMutation({
    mutationFn: createRol,
    onSuccess: (result) => {
      if (result.error) {
        toast({
          title: 'Error',
          description: result.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Rol creado',
          description: result.message,
        });
        setCreatedRole(result.data || null);
        setShowPermissionsModal(true);
      }
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'No se pudo crear el rol',
        variant: 'destructive',
      });
    },
  });

  const handleContinue = () => {
    setCurrentStep(2);
  };

  const handleBack = () => {
    setCurrentStep(1);
  };

  const resetModal = () => {
    setCurrentStep(1);
    setCreatedRole(null);
    setIsNewCategoria(false);
    setIsNewNivel(false);
    setIsNewDepartamento(false);
    form.reset();
  };

  const handleSubmit = (data: RolFormData) => {
    if (currentStep === 1) {
      handleContinue();
      return;
    }

    createMutation.mutate(data);
  };

  const categorias = categoriasData ?? [];
  const departamentos = departamentosData ?? [];
  const niveles = nivelesData ?? [];

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Crear Nuevo Rol
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <div className="bg-amber-100 p-2 rounded-lg mr-3">
                {currentStep === 1 ? (
                  <Shield className="w-5 h-5 text-amber-700" />
                ) : (
                  <Key className="w-5 h-5 text-amber-700" />
                )}
              </div>
              {currentStep === 1 ? 'Crear Nuevo Rol - Paso 1' : 'Crear Nuevo Rol - Paso 2'}
            </DialogTitle>
            <DialogDescription>
              {currentStep === 1
                ? 'Complete la información básica del rol.'
                : 'Revise la información y cree el rol para continuar con la asignación de permisos.'
              }
            </DialogDescription>
            <div className="flex items-center justify-center space-x-4 mt-4">
              <div className={`flex items-center space-x-2 ${currentStep === 1 ? 'text-amber-600' : 'text-green-600'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${currentStep === 1 ? 'bg-amber-600' : 'bg-green-600'}`}>
                  1
                </div>
                <span className="text-sm font-medium">Información del Rol</span>
              </div>
              <div className={`w-8 h-0.5 ${currentStep === 2 ? 'bg-amber-600' : 'bg-gray-300'}`}></div>
              <div className={`flex items-center space-x-2 ${currentStep === 2 ? 'text-amber-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${currentStep === 2 ? 'bg-amber-600' : 'bg-gray-300'}`}>
                  2
                </div>
                <span className="text-sm font-medium">Confirmar y agregar permisos</span>
              </div>
            </div>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              {currentStep === 1 && (
                <>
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
                              <SelectTrigger className='w-full'>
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
                              <SelectTrigger className='w-full'>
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
                              <SelectTrigger className='w-full'>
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
                </>
              )}

              {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <Key className="w-5 h-5 text-amber-600 mr-2" />
                      <h4 className="font-medium text-amber-800">
                        Próximo paso: Asignación de Permisos
                      </h4>
                    </div>
                    <p className="text-amber-700 text-sm mt-1">
                      Después de crear el rol, podrá asignar los permisos específicos para cada módulo y acción del sistema.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <Label className="text-muted-foreground">Código</Label>
                      <p className="font-medium">{form.watch('codigo')}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Nombre</Label>
                      <p className="font-medium">{form.watch('nombre')}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Categoría</Label>
                      <p className="font-medium">{form.watch('categoria') || 'No definida'}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Nivel</Label>
                      <p className="font-medium">{form.watch('nivel') || 'No definido'}</p>
                    </div>
                    <div className="md:col-span-2">
                      <Label className="text-muted-foreground">Descripción</Label>
                      <p className="font-medium">{form.watch('descripcion') || 'No definida'}</p>
                    </div>
                  </div>
                </div>
              )}

              <DialogFooter className="flex justify-between">
                <div className="flex space-x-2">
                  {currentStep === 2 && (
                    <Button type="button" variant="outline" onClick={handleBack}>
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Atrás
                    </Button>
                  )}
                  <DialogClose asChild>
                    <Button variant="outline" onClick={resetModal}>Cancelar</Button>
                  </DialogClose>
                </div>

                <Button type="submit" disabled={createMutation.isPending} variant={"save"}>
                  {createMutation.isPending ? (
                    <>
                      <ButtonLoader size="sm" />
                      {currentStep === 1 ? 'Continuando...' : 'Creando...'}
                    </>
                  ) : currentStep === 1 ? (
                    <>
                      <ArrowRight className="w-4 h-4 mr-2" />
                      Continuar
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Crear rol y asignar permisos
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {createdRole && (
        <RolePermissionsModal
          open={showPermissionsModal}
          onOpenChange={(open) => {
            setShowPermissionsModal(open);
            if (!open) {
              setOpen(false);
              resetModal();
              router.refresh();
            }
          }}
          role={createdRole}
        />
      )}
    </>
  );
};
