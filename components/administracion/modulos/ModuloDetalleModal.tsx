'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { IModulo } from '@/interfaces/moduloInterfaces';
import { CheckCircle, XCircle, Eye, Settings, Users } from 'lucide-react';
import ModuleIcon from '@/components/shared/ModuleIcon';

interface ModuloDetalleModalProps {
  isOpen: boolean;
  onClose: () => void;
  modulo: IModulo | null;
  isLoading?: boolean;
}

export const ModuloDetalleModal = ({
  isOpen,
  onClose,
  modulo,
  isLoading = false
}: ModuloDetalleModalProps) => {
  if (isLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Cargando detalles...</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!modulo) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Detalles del Módulo
          </DialogTitle>
          <DialogDescription>
            Información completa del módulo seleccionado
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Información Básica */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Información Básica</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Código</label>
                  <p className="font-mono text-sm bg-muted px-2 py-1 rounded">{modulo.codigo}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Estado</label>
                  <div className="flex items-center gap-2 mt-1">
                    {modulo.activo ? (
                      <>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <Badge variant="default" className="bg-green-100 text-green-800">
                          Activo
                        </Badge>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-red-500" />
                        <Badge variant="secondary" className="bg-red-100 text-red-800">
                          Inactivo
                        </Badge>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Nombre</label>
                <div className="flex items-center gap-2 mt-1">
                  <ModuleIcon iconName={modulo.icono} className="w-5 h-5 text-blue-600" />
                  <p className="text-base font-medium">{modulo.nombre}</p>
                </div>
              </div>

              {modulo.descripcion && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Descripción</label>
                  <p className="text-sm text-muted-foreground">{modulo.descripcion}</p>
                </div>
              )}

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Categoría</label>
                  <p className="text-sm">{modulo.categoria}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Orden</label>
                  <p className="text-sm">{modulo.orden_visualizacion}</p>
                </div>
                {modulo.icono && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Icono</label>
                    <div className="flex items-center gap-2 mt-1">
                      <ModuleIcon iconName={modulo.icono} className="w-4 h-4 text-blue-600" />
                      <p className="text-sm font-mono">{modulo.icono}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Estadísticas */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Estadísticas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {modulo._count?.modulo_acciones || 0}
                  </div>
                  <div className="text-sm text-blue-600 font-medium">Acciones</div>
                </div>
                {/* <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {modulo._count?.plan_Modulos || 0}
                  </div>
                  <div className="text-sm text-green-600 font-medium">Planes</div>
                </div> */}
              </div>
            </CardContent>
          </Card>

          {/* Acciones */}
          {modulo.acciones && modulo.acciones.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Acciones ({modulo.acciones.length})
                </CardTitle>
                <CardDescription>
                  Lista de acciones asociadas a este módulo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {modulo.acciones.map((accion, index) => (
                    <div
                      key={accion.id || index}
                      className="flex items-center justify-between p-3 bg-muted rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{accion.nombre}</p>
                        {accion.descripcion && (
                          <p className="text-sm text-muted-foreground">{accion.descripcion}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Planes de Módulo */}
          {modulo.planModulos && modulo.planModulos.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Planes de Módulo ({modulo.planModulos.length})
                </CardTitle>
                <CardDescription>
                  Lista de planes que incluyen este módulo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {modulo.planModulos.map((plan, index) => (
                    <div
                      key={plan.id || index}
                      className="flex items-center justify-between p-3 bg-muted rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{plan.nombre}</p>
                      </div>
                      <Badge variant={plan.activo ? "default" : "secondary"}>
                        {plan.activo ? "Activo" : "Inactivo"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Información Técnica */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Información Técnica</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">ID del Módulo</label>
                  <p className="text-xs font-mono bg-muted px-2 py-1 rounded break-all">
                    {modulo.id_modulo}
                  </p>
                </div>
                {modulo.path && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Ruta</label>
                    <p className="text-xs font-mono bg-muted px-2 py-1 rounded">
                      {modulo.path}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}