'use client';

import { getEmpresas } from '@/actions/empresaActions';
import { getHorarios } from '@/actions/horarioActions';
import { getRolesActivos, getRolesNiveles } from '@/actions/rolActions';
import { createUsuario, getUsuariosDepartamentos, getUsuariosPuestos } from '@/actions/usuarioActions';
import CountryCodeSelect from '@/components/shared/CountryCodeSelect';
import { ButtonLoader } from '@/components/shared/Loaders';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/use-toast';
import { IEmpresaWithSubscripciones } from '@/interfaces/empresaInterfaces';
import { IRol } from '@/interfaces/rolInterfaces';
import { ICreateUsuario, IHorarioBase, IRolesUsuario } from '@/interfaces/usuarioInterfaces';
import { UsuarioFormData, usuarioSchema } from '@/schemas/usuarioSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Calendar, Plus, Search, User, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';

interface CreateUsuarioModalProps {
  onSuccess?: () => void;
}

export default function CreateUsuarioModal({ onSuccess }: CreateUsuarioModalProps = {}) {
  const [open, setOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [empresas, setEmpresas] = useState<IEmpresaWithSubscripciones[]>([]);
  const [roles, setRoles] = useState<IRol[]>([]);
  const [horarios, setHorarios] = useState<IHorarioBase[]>([]);
  const [departamentos, setDepartamentos] = useState<string[]>([]);
  const [puestos, setPuestos] = useState<string[]>([]);
  const [niveles, setNiveles] = useState<string[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<IRolesUsuario[]>([]);
  const [selectedCountryCode, setSelectedCountryCode] = useState('+52'); 
  const [roleSearchTerm, setRoleSearchTerm] = useState(''); 
  const [isNewDepartamento, setIsNewDepartamento] = useState(false);
  const [isNewPuesto, setIsNewPuesto] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<UsuarioFormData>({
    resolver: zodResolver(usuarioSchema),
    defaultValues: {
      id_empresa: '',
      numero_empleado: '',
      nombre_usuario: '',
      email: '',
      password: '',
      nombre: '',
      apellido_paterno: '',
      apellido_materno: '',
      curp: '',
      rfc: '',
      departamento: '',
      puesto: '',
      nivel: 'Medio',
      fecha_ingreso: '',
      id_horario_base: '',
      telefono: '',
      extension: '',
      activo: true,
    },
  });

  const resetModal = useCallback(() => {
    setCurrentStep(1);
    setSelectedRoles([]);
    setSelectedCountryCode('+52'); 
    setRoleSearchTerm(''); 
    setIsNewDepartamento(false);
    setIsNewPuesto(false);
    form.reset({
      id_empresa: '',
      numero_empleado: '',
      nombre_usuario: '',
      email: '',
      password: '',
      nombre: '',
      apellido_paterno: '',
      apellido_materno: '',
      curp: '',
      rfc: '',
      departamento: '',
      puesto: '',
      nivel: 'Medio',
      fecha_ingreso: '',
      id_horario_base: '',
      telefono: '',
      extension: '',
      activo: true,
    });
  }, [form]);

  const filteredRoles = useMemo(() => {
    if (!roleSearchTerm) return roles;
    
    const term = roleSearchTerm.toLowerCase();
    return roles.filter(rol => 
      rol.nombre.toLowerCase().includes(term) ||
      rol.codigo.toLowerCase().includes(term) ||
      (rol.categoria && rol.categoria.toLowerCase().includes(term)) || 
      (rol.nivel && rol.nivel.toLowerCase().includes(term)) || 
      (rol.departamento && rol.departamento.toLowerCase().includes(term))
    );
  }, [roles, roleSearchTerm]);

  const toUpperCase = (value: string) => {
    return value.toUpperCase();
  };

  useEffect(() => {
    if (open) {
      resetModal();

      startTransition(async () => {
        try {
          const [empresasRes, rolesRes, horariosRes, departamentosRes, puestosRes, nivelesRes] = await Promise.all([
            getEmpresas(),
            getRolesActivos(),
            getHorarios(),
            getUsuariosDepartamentos(),
            getUsuariosPuestos(),
            getRolesNiveles()
          ]);

          if (empresasRes.data) {
            setEmpresas(empresasRes.data);
          }
          if (rolesRes.data) {
            setRoles(rolesRes.data);
          }
          if (horariosRes.data) {
            setHorarios(horariosRes.data);
          }
          if (departamentosRes.data) {
            setDepartamentos(departamentosRes.data);
          }
          if (puestosRes.data) {
            setPuestos(puestosRes.data);
          }
          if (nivelesRes.data) {
            setNiveles(nivelesRes.data);
          }
        } catch {
          toast({
            title: 'Error',
            description: 'No se pudieron cargar los datos de configuración',
            variant: 'destructive',
          });
        }
      });
    }
  }, [open, startTransition, toast, resetModal]);

  const handleRoleChange = (rolId: number, checked: boolean) => {
    if (checked) {
      const newRole: IRolesUsuario = {
        id_rol: rolId,
        prioridad_usuario: selectedRoles.length + 1,
        es_rol_principal: selectedRoles.length === 0,
        fecha_inicio: new Date().toISOString().split('T')[0],
        activo: true,
      };
      setSelectedRoles([...selectedRoles, newRole]);
    } else {
      setSelectedRoles(selectedRoles.filter(role => role.id_rol !== rolId));
    }
  };

  const handlePrincipalRoleChange = (rolId: number, isPrincipal: boolean) => {
    setSelectedRoles(selectedRoles.map(role => ({
      ...role,
      es_rol_principal: role.id_rol === rolId ? isPrincipal : false
    })));
  };

  const handleRoleActiveChange = (rolId: number, activo: boolean) => {
    setSelectedRoles(selectedRoles.map(role =>
      role.id_rol === rolId ? { ...role, activo } : role
    ));
  };

  const handleDateChange = (rolId: number, fecha_inicio: string) => {
    setSelectedRoles(selectedRoles.map(role =>
      role.id_rol === rolId ? { ...role, fecha_inicio } : role
    ));
  };

  const handleContinue = () => {
    setCurrentStep(2);
  };

  const handleBack = () => {
    setCurrentStep(1);
  };

  const handleSubmit = (data: UsuarioFormData) => {
    if (currentStep === 1) {
      handleContinue();
      return;
    }

    if (selectedRoles.length === 0) {
      toast({
        title: 'Error',
        description: 'Debe seleccionar al menos un rol',
        variant: 'destructive',
      });
      return;
    }

    const principalRole = selectedRoles.find(role => role.es_rol_principal);
    if (!principalRole) {
      toast({
        title: 'Error',
        description: 'Debe seleccionar un rol principal',
        variant: 'destructive',
      });
      return;
    }

    startTransition(async () => {
      try {
        const telefonoCompleto = data.telefono 
          ? `${selectedCountryCode}${data.telefono.replace(/\D/g, '')}`
          : undefined;

        const createData: ICreateUsuario = {
          id_empresa: Number(data.id_empresa),
          numero_empleado: toUpperCase(data.numero_empleado),
          nombre_usuario: toUpperCase(data.nombre_usuario),
          email: data.email,
          password: data.password,
          nombre: toUpperCase(data.nombre),
          apellido_paterno: toUpperCase(data.apellido_paterno),
          apellido_materno: toUpperCase(data.apellido_materno),
          curp: data.curp ? toUpperCase(data.curp) : undefined,
          rfc: data.rfc ? toUpperCase(data.rfc) : undefined,
          departamento: toUpperCase(data.departamento),
          puesto: toUpperCase(data.puesto),
          nivel: toUpperCase(data.nivel),
          fecha_ingreso: data.fecha_ingreso,
          id_horario_base: Number(data.id_horario_base),
          telefono: telefonoCompleto,
          extension: data.extension ? toUpperCase(data.extension) : undefined,
          activo: data.activo,
          roles: selectedRoles,
        };

        const response = await createUsuario(createData);

        if (response.error) {
          toast({
            title: 'Error',
            description: response.message,
            variant: 'destructive',
          });
        } else {
          toast({
            title: 'Usuario creado',
            description: response.message,
          });
          resetModal();
          setOpen(false);
          if (onSuccess) {
            onSuccess();
          } else {
            router.refresh();
          }
        }
      } catch {
        toast({
          title: 'Error',
          description: 'No se pudo crear el usuario',
          variant: 'destructive',
        });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Crear Nuevo Usuario
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <div className="bg-amber-100 p-2 rounded-lg mr-3">
              {currentStep === 1 ? (
                <User className="w-5 h-5 text-amber-700" />
              ) : (
                <Users className="w-5 h-5 text-amber-700" />
              )}
            </div>
            {currentStep === 1 ? 'Crear Nuevo Usuario - Paso 1' : 'Crear Nuevo Usuario - Paso 2'}
          </DialogTitle>
          <DialogDescription>
            {currentStep === 1
              ? 'Complete la información personal y laboral del usuario.'
              : 'Seleccione los roles que tendrá el usuario en el sistema.'
            }
          </DialogDescription>
          <div className="flex items-center justify-center space-x-4 mt-4">
            <div className={`flex items-center space-x-2 ${currentStep === 1 ? 'text-amber-600' : 'text-green-600'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${currentStep === 1 ? 'bg-amber-600' : 'bg-green-600'}`}>
                1
              </div>
              <span className="text-sm font-medium">Información Personal</span>
            </div>
            <div className={`w-8 h-0.5 ${currentStep === 2 ? 'bg-amber-600' : 'bg-gray-300'}`}></div>
            <div className={`flex items-center space-x-2 ${currentStep === 2 ? 'text-amber-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${currentStep === 2 ? 'bg-amber-600' : 'bg-gray-300'}`}>
                2
              </div>
              <span className="text-sm font-medium">Roles</span>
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
                    name="id_empresa"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Empresa</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className='w-full'>
                              <SelectValue placeholder="Seleccionar empresa" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {empresas.map((empresa) => (
                              <SelectItem key={empresa.id_empresa} value={empresa.id_empresa.toString()}>
                                {empresa.nombre}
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
                    name="numero_empleado"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Número de Empleado</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Ingrese el número de empleado" 
                            {...field} 
                            onChange={(e) => field.onChange(toUpperCase(e.target.value))}
                            className="uppercase"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="nombre_usuario"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre de Usuario</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Ingrese el nombre de usuario" 
                            {...field} 
                            onChange={(e) => field.onChange(toUpperCase(e.target.value))}
                            className="uppercase"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input 
                            type="email" 
                            placeholder="Ingrese el email" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contraseña Temporal</FormLabel>
                      <FormControl>
                        <Input 
                          type="password" 
                          placeholder="Ingrese la contraseña temporal" 
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        La contraseña será cambiada en el primer inicio de sesión
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="nombre"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Ingrese el nombre" 
                            {...field} 
                            onChange={(e) => field.onChange(toUpperCase(e.target.value))}
                            className="uppercase"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="apellido_paterno"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Apellido Paterno</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Ingrese el apellido paterno" 
                            {...field} 
                            onChange={(e) => field.onChange(toUpperCase(e.target.value))}
                            className="uppercase"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="apellido_materno"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Apellido Materno</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Ingrese el apellido materno" 
                            {...field} 
                            onChange={(e) => field.onChange(toUpperCase(e.target.value))}
                            className="uppercase"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="curp"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CURP</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Ingrese la CURP" 
                            {...field} 
                            onChange={(e) => field.onChange(toUpperCase(e.target.value))}
                            className="uppercase"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="rfc"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>RFC</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Ingrese el RFC" 
                            {...field} 
                            onChange={(e) => field.onChange(toUpperCase(e.target.value))}
                            className="uppercase"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                            placeholder="Nuevo departamento"
                            onChange={(e) => field.onChange(toUpperCase(e.target.value))}
                            className="mt-2 uppercase"
                          />
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="puesto"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Puesto</FormLabel>
                        <Select
                          onValueChange={(value) => {
                            if (value === '__new__') {
                              setIsNewPuesto(true);
                              field.onChange('');
                            } else {
                              setIsNewPuesto(false);
                              field.onChange(value.toUpperCase());
                            }
                          }}
                          value={isNewPuesto ? '__new__' : field.value}
                        >
                          <FormControl>
                            <SelectTrigger className='w-full'>
                              <SelectValue placeholder="Seleccionar puesto" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="__new__">Crear nuevo puesto...</SelectItem>
                            {puestos.map((puesto) => (
                              <SelectItem key={puesto} value={puesto}>
                                {puesto}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {isNewPuesto && (
                          <Input
                            placeholder="Ingrese el nuevo puesto"
                            onChange={(e) => field.onChange(toUpperCase(e.target.value))}
                            className="mt-2 uppercase"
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
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className='w-full'>
                              <SelectValue placeholder="Seleccionar nivel" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {niveles.map((nivel) => (
                              <SelectItem key={nivel} value={nivel}>
                                {nivel}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="fecha_ingreso"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fecha de Ingreso</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="id_horario_base"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Horario Base</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className='w-full'>
                              <SelectValue placeholder="Seleccionar horario" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {horarios.map((horario) => (
                              <SelectItem key={horario.id_horario} value={horario.id_horario.toString()}>
                                {horario.nombre} ({horario.codigo})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="telefono"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Teléfono</FormLabel>
                        <div className="flex space-x-2">
                          <CountryCodeSelect 
                            value={selectedCountryCode} 
                            onValueChange={setSelectedCountryCode}
                          />
                          <FormControl>
                            <Input 
                              placeholder="Ingrese el teléfono" 
                              {...field} 
                            />
                          </FormControl>
                        </div>
                        <FormDescription>
                          El teléfono se guardará como: {selectedCountryCode}{field.value || '3111234567'}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="extension"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Extensión</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Ingrese la extensión" 
                            {...field} 
                            onChange={(e) => field.onChange(toUpperCase(e.target.value))}
                            className="uppercase"
                          />
                        </FormControl>
                        <FormMessage />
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
                          <FormLabel>¿Usuario activo?</FormLabel>
                          <FormDescription>
                            El usuario podrá acceder al sistema si está activo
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
                <div className="text-sm text-gray-600 mb-4">
                  Seleccione los roles que tendrá el usuario. Debe marcar uno como principal.
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Buscar roles por nombre, código, categoría, nivel o departamento..."
                    value={roleSearchTerm}
                    onChange={(e) => setRoleSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {filteredRoles.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    {roleSearchTerm ? 'No se encontraron roles que coincidan con la búsqueda' : 'No hay roles disponibles'}
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                      {filteredRoles.map((rol) => {
                        const isSelected = selectedRoles.some(r => r.id_rol === rol.id_rol);
                        const selectedRole = selectedRoles.find(r => r.id_rol === rol.id_rol);

                        return (
                          <Card key={rol.id_rol} className={`transition-all ${isSelected ? 'ring-2 ring-amber-500 bg-amber-50' : ''}`}>
                            <CardHeader className="pb-3">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center space-x-3">
                                  <Checkbox
                                    checked={isSelected}
                                    onCheckedChange={(checked) => handleRoleChange(rol.id_rol, checked as boolean)}
                                  />
                                  <div>
                                    <CardTitle className="text-sm font-medium">{rol.nombre}</CardTitle>
                                    <p className="text-xs text-gray-500">{rol.codigo}</p>
                                  </div>
                                </div>
                                {isSelected && (
                                  <Badge variant={selectedRole?.es_rol_principal ? "default" : "secondary"} className="text-xs">
                                    {selectedRole?.es_rol_principal ? "Principal" : "Secundario"}
                                  </Badge>
                                )}
                              </div>
                            </CardHeader>

                            {isSelected && (
                              <CardContent className="pt-0 space-y-3">
                                <div className="flex items-center justify-between">
                                  <label className="text-xs font-medium text-gray-700">Rol Principal</label>
                                  <Switch
                                    checked={selectedRole?.es_rol_principal || false}
                                    onCheckedChange={(checked) => handlePrincipalRoleChange(rol.id_rol, checked)}
                                  />
                                </div>

                                <div className="flex items-center justify-between">
                                  <label className="text-xs font-medium text-gray-700">Activo</label>
                                  <Switch
                                    checked={selectedRole?.activo || false}
                                    onCheckedChange={(checked) => handleRoleActiveChange(rol.id_rol, checked)}
                                  />
                                </div>

                                <div>
                                  <label className="text-xs font-medium text-gray-700 block mb-1">
                                    <Calendar className="w-3 h-3 inline mr-1" />
                                    Fecha de Inicio
                                  </label>
                                  <Input
                                    type="date"
                                    value={selectedRole?.fecha_inicio || ''}
                                    onChange={(e) => handleDateChange(rol.id_rol, e.target.value)}
                                    className="text-xs"
                                  />
                                </div>

                                <div className="text-xs text-gray-500">
                                  <div>Categoría: {rol.categoria || 'No especificada'}</div>
                                  <div>Nivel: {rol.nivel || 'No especificado'}</div>
                                  {rol.departamento && <div>Departamento: {rol.departamento}</div>}
                                </div>
                              </CardContent>
                            )}
                          </Card>
                        );
                      })}
                    </div>

                    {roleSearchTerm && (
                      <div className="text-xs text-muted-foreground text-center">
                        {filteredRoles.length} de {roles.length} roles encontrados
                      </div>
                    )}
                  </>
                )}

                {selectedRoles.length > 0 && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <h4 className="text-sm font-medium mb-2">Roles seleccionados: {selectedRoles.length}</h4>
                    <div className="text-xs text-gray-600">
                      Rol principal: {selectedRoles.find(r => r.es_rol_principal) ?
                        roles.find(rol => rol.id_rol === selectedRoles.find(r => r.es_rol_principal)?.id_rol)?.nombre || 'No definido' :
                        'No seleccionado'
                      }
                    </div>
                  </div>
                )}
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

              <Button type="submit" disabled={isPending} variant={"save"}>
                {isPending ? (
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
                    Crear usuario
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}