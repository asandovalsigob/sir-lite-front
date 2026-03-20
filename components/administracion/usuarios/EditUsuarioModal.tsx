'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { UsuarioEditFormData, usuarioEditSchema } from '@/schemas/usuarioSchema';
import { IUsuarioWithDetails, IUpdateUsuario, IHorarioBase, IRolesUsuario } from '@/interfaces/usuarioInterfaces';
import { IEmpresaWithSubscripciones } from '@/interfaces/empresaInterfaces';
import { IRol } from '@/interfaces/rolInterfaces';
import { updateUsuario, getUsuarioById, getUsuariosDepartamentos, getUsuariosPuestos } from '@/actions/usuarioActions';
import { getEmpresas } from '@/actions/empresaActions';
import { getRoles, getRolesNiveles } from '@/actions/rolActions';
import { getHorarios } from '@/actions/horarioActions';
import { useToast } from '@/components/ui/use-toast';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Users, Edit, ArrowLeft, ArrowRight, Calendar, User, Search, Loader2 } from 'lucide-react';
import { ModalLoader, ButtonLoader } from '@/components/shared/Loaders';
import CountryCodeSelect, { countryCodes } from '@/components/shared/CountryCodeSelect';

interface EditUsuarioModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  usuarioId: number | string | null;
  onSuccess?: () => void;
}

export const EditUsuarioModal = ({ open, onOpenChange, usuarioId, onSuccess }: EditUsuarioModalProps) => {
  const { toast } = useToast();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [usuarioData, setUsuarioData] = useState<IUsuarioWithDetails | null>(null);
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

  const form = useForm<UsuarioEditFormData>({
    resolver: zodResolver(usuarioEditSchema),
    defaultValues: {
      id_empresa: '',
      numero_empleado: '',
      nombre_usuario: '',
      email: '',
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

  const loadUsuarioData = useCallback(async () => {
    if (!usuarioId) return;

    setIsLoading(true);
    try {
      const [usuarioRes, empresasRes, rolesRes, horariosRes, departamentosRes, puestosRes, nivelesRes] = await Promise.all([
        getUsuarioById(usuarioId),
        getEmpresas(),
        getRoles(),
        getHorarios(),
        getUsuariosDepartamentos(),
        getUsuariosPuestos(),
        getRolesNiveles()
      ]);

      if (usuarioRes.error || !usuarioRes.data) {
        toast({
          title: 'Error',
          description: usuarioRes.message || 'No se pudo cargar la información del usuario',
          variant: 'destructive',
        });
        onOpenChange(false);
        return;
      }

      const usuario = usuarioRes.data;
      setUsuarioData(usuario);
      if (empresasRes.data) {
        setEmpresas(empresasRes.data);
      }
      if (rolesRes.data) {
        setRoles(rolesRes.data);
      }
      if (horariosRes.data) {
        setHorarios(horariosRes.data);
      }

      const currentDepartamentos = departamentosRes.data || [];
      const currentPuestos = puestosRes.data || [];

      setDepartamentos(currentDepartamentos);
      setPuestos(currentPuestos);

      if (nivelesRes.data) {
        setNiveles(nivelesRes.data);
      }

      let fechaIngreso = '';
      if (usuario.fecha_ingreso && usuario.fecha_ingreso !== null) {
        try {
          const date = new Date(usuario.fecha_ingreso);
          fechaIngreso = date.toISOString().split('T')[0];
        } catch {
          fechaIngreso = '';
        }
      }

      let telefonoSinCodigo = usuario.telefono ?? '';
      let codigoPais = '+52';

      if (usuario.telefono) {
        const codigoEncontrado = countryCodes.find(country =>
          usuario.telefono?.startsWith(country.code)
        );
        if (codigoEncontrado) {
          codigoPais = codigoEncontrado.code;
          telefonoSinCodigo = usuario.telefono.replace(codigoEncontrado.code, '');
        }
      }

      setSelectedCountryCode(codigoPais);

      // Soportar tanto usuario_roles (snake_case) como usuarioRoles (camelCase)
      const rolesArray = (usuario.usuario_roles || usuario.usuarioRoles) ?? [];
      const existingRoles: IRolesUsuario[] = Array.isArray(rolesArray) && rolesArray.length > 0
        ? rolesArray.map(ur => ({
          id_rol: ur.id_rol,
          prioridad_usuario: ur.prioridad_usuario,
          es_rol_principal: ur.es_rol_principal,
          fecha_inicio: new Date(ur.fecha_inicio).toISOString().split('T')[0],
          activo: ur.activo,
        }))
        : [];
      setSelectedRoles(existingRoles);

      const currentDepartamento = usuario.departamento;
      const currentPuesto = usuario.puesto;

      setIsNewDepartamento(!currentDepartamentos.includes(currentDepartamento));
      setIsNewPuesto(!currentPuestos.includes(currentPuesto));

      form.reset({
        id_empresa: usuario.id_empresa.toString(),
        numero_empleado: usuario.numero_empleado,
        nombre_usuario: usuario.nombre_usuario,
        email: usuario.email,
        nombre: usuario.nombre,
        apellido_paterno: usuario.apellido_paterno,
        apellido_materno: usuario.apellido_materno,
        curp: usuario.curp ?? '',
        rfc: usuario.rfc ?? '',
        departamento: usuario.departamento,
        puesto: usuario.puesto,
        nivel: usuario.nivel as 'Alto' | 'Medio' | 'Bajo',
        fecha_ingreso: fechaIngreso,
        id_horario_base: usuario.id_horario_base.toString(),
        telefono: telefonoSinCodigo,
        extension: usuario.extension ?? '',
        activo: usuario.activo,
      });
    } catch {
      toast({
        title: 'Error',
        description: 'No se pudo cargar la información del usuario',
        variant: 'destructive',
      });
      onOpenChange(false);
    } finally {
      setIsLoading(false);
    }
  }, [usuarioId, toast, onOpenChange, form]);

  useEffect(() => {
    if (open && usuarioId) {
      loadUsuarioData();
    }
  }, [open, usuarioId, loadUsuarioData]);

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

  const resetModal = () => {
    setCurrentStep(1);
    setSelectedRoles([]);
    setSelectedCountryCode('+52');
    setRoleSearchTerm('');
    setUsuarioData(null);
    setIsNewDepartamento(false);
    setIsNewPuesto(false);
    form.reset();
  };

  const handleSubmit = async (data: UsuarioEditFormData) => {
    if (!usuarioId || !usuarioData) return;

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

    setIsSubmitting(true);

    try {
      const telefonoCompleto = data.telefono
        ? `${selectedCountryCode}${data.telefono.replace(/\D/g, '')}`
        : undefined;

      const updateData: IUpdateUsuario = {
        id_empresa: Number(data.id_empresa),
        numero_empleado: toUpperCase(data.numero_empleado),
        nombre_usuario: toUpperCase(data.nombre_usuario),
        email: data.email,
        nombre: toUpperCase(data.nombre),
        apellido_paterno: toUpperCase(data.apellido_paterno),
        apellido_materno: toUpperCase(data.apellido_materno),
        departamento: toUpperCase(data.departamento),
        puesto: toUpperCase(data.puesto),
        nivel: toUpperCase(data.nivel),
        id_horario_base: Number(data.id_horario_base),
        activo: data.activo,
        roles: selectedRoles,
      };

      if (data.curp && data.curp.trim() !== '') updateData.curp = toUpperCase(data.curp);
      if (data.rfc && data.rfc.trim() !== '') updateData.rfc = toUpperCase(data.rfc);
      if (data.fecha_ingreso && data.fecha_ingreso.trim() !== '') updateData.fecha_ingreso = data.fecha_ingreso;
      if (telefonoCompleto && telefonoCompleto.trim() !== '') updateData.telefono = telefonoCompleto;
      if (data.extension && data.extension.trim() !== '') updateData.extension = toUpperCase(data.extension);

      console.log(updateData)
      const response = await updateUsuario(usuarioId, updateData);

      if (response.error) {
        toast({
          title: 'Error',
          description: response.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Usuario actualizado',
          description: response.message,
        });
        onOpenChange(false);
        if (onSuccess) {
          onSuccess();
        } else {
          router.refresh();
        }
      }
    } catch {
      toast({
        title: 'Error',
        description: 'No se pudo actualizar el usuario',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!isSubmitting && !isLoading) {
      onOpenChange(newOpen);
      if (!newOpen) {
        resetModal();
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          {currentStep === 2 ? (
            <div className="flex justify-between items-center">
              <div>
                <DialogTitle className="flex items-center">
                  <div className="bg-amber-100 p-2 rounded-lg mr-3">
                    <Users className="w-5 h-5 text-amber-700" />
                  </div>
                  Editar Usuario - Paso 2
                  {usuarioData && (
                    <span className="ml-2 text-sm font-normal text-muted-foreground">
                      - {usuarioData.nombre} {usuarioData.apellido_paterno}
                    </span>
                  )}
                </DialogTitle>
                <DialogDescription>
                  Modifique los roles que tendrá el usuario en el sistema.
                </DialogDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOpenChange(false)}
                  disabled={isSubmitting}
                >
                  Cancelar
                </Button>
                <Button 
                  type="submit"
                  disabled={isSubmitting}
                  variant="save"
                  form="edit-usuario-form"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Actualizando...
                    </>
                  ) : (
                    "Actualizar Usuario"
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <DialogTitle className="flex items-center">
                <div className="bg-amber-100 p-2 rounded-lg mr-3">
                  <User className="w-5 h-5 text-amber-700" />
                </div>
                Editar Usuario - Paso 1
                {usuarioData && (
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    - {usuarioData.nombre} {usuarioData.apellido_paterno}
                  </span>
                )}
              </DialogTitle>
              <DialogDescription>
                Modifique la información personal y laboral del usuario.
              </DialogDescription>
            </div>
          )}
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

        {isLoading ? (
          <ModalLoader text="Cargando información del usuario..." />
        ) : (
          <>
            <Form {...form}>
              <form id="edit-usuario-form" onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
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
                                placeholder="Ingrese el correo electrónico"
                                {...field}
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
                                placeholder="Nuevo puesto"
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
                              El teléfono se guardará como: {selectedCountryCode}{field.value}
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
                      Modifique los roles que tendrá el usuario. Debe marcar uno como principal.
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

                <div className="flex justify-between pt-4">
                  <div className="flex space-x-2">
                    {currentStep === 2 && (
                      <Button type="button" variant="outline" onClick={handleBack}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Atrás
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleOpenChange(false)}
                      disabled={isSubmitting}
                    >
                      Cancelar
                    </Button>
                  </div>

                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <ButtonLoader size="sm" />
                        {currentStep === 1 ? 'Continuando...' : 'Actualizando...'}
                      </>
                    ) : currentStep === 1 ? (
                      <>
                        <ArrowRight className="w-4 h-4 mr-2" />
                        Continuar
                      </>
                    ) : (
                      <>
                        <Edit className="w-4 h-4 mr-2" />
                        Actualizar Usuario
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}