"use client"

import { deleteModulo, getModuloById } from "@/actions/moduloActions"
import { useProtectedRoutes } from "@/hooks/useRoutes"
import type { IModulo } from "@/interfaces/moduloInterfaces"
import { Edit, Eye, EyeOff, Layers, MoreHorizontal, Package, Route, Trash2 } from "lucide-react"
import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
// import { CreateModuloModal } from "@/components/administracion/modulos/CreateModuloModal"
import { BulkCreateModulosModal } from "@/components/administracion/modulos/BulkCreateModulosModal"
import { EditModuloModal } from "@/components/administracion/modulos/EditModuloModal"
import { ModuloDetalleModal } from "@/components/administracion/modulos/ModuloDetalleModal"
import ModuleIcon from "@/components/shared/ModuleIcon"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Switch } from "@/components/ui/switch"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Table, TableBody, TableCell, TableHead, TableHeader } from "@/components/ui/table"
import { toast } from "sonner"

interface RoutesListProps {
  modulos: IModulo[]
}

interface ModuloNode {
  modulo: IModulo
  level: number
}

interface SubcategoryGroup {
  subcategoria: string | null
  displayName: string
  modulos: ModuloNode[]
}

interface RouteGroup {
  section: string
  displayName: string
  subcategories: SubcategoryGroup[]
}

function getSectionDisplayName(section: string): string {
  const sectionNames: Record<string, string> = {
    administracion: "Administración",
    infracciones: "Infracciones",
    reportes: "Reportes",
    configuracion: "Configuración",
  }
  return sectionNames[section] || section.charAt(0).toUpperCase() + section.slice(1)
}

function buildModuleHierarchy(modulos: IModulo[]): RouteGroup[] {
  // Agrupar por sección raíz
  const groupedBySections = modulos.reduce(
    (acc, modulo) => {
      if (!modulo.path) return acc

      const pathParts = modulo.path.split("/").filter(Boolean)
      const section = pathParts[0] || "root"

      if (!acc[section]) {
        acc[section] = []
      }
      acc[section].push(modulo)
      return acc
    },
    {} as Record<string, IModulo[]>,
  )

  // Convertir a RouteGroups con jerarquía y subcategorías
  const routeGroups: RouteGroup[] = Object.entries(groupedBySections).map(([section, modulos]) => {
    const sortedModulos = [...modulos].sort((a, b) => {
      const pathA = a.path || ""
      const pathB = b.path || ""

      // Comparar las rutas alfabéticamente
      const pathComparison = pathA.localeCompare(pathB)

      // Si una ruta es prefijo de otra, la más corta va primero (padre antes que hijo)
      if (pathA.startsWith(pathB) || pathB.startsWith(pathA)) {
        return pathA.length - pathB.length
      }

      // Si no hay relación padre-hijo, ordenar por orden de visualización primero
      const ordenComparison = a.orden_visualizacion - b.orden_visualizacion
      if (ordenComparison !== 0) return ordenComparison

      // Si tienen el mismo orden, ordenar alfabéticamente
      return pathComparison
    })

    // Agrupar por subcategoría
    const groupedBySubcategory = sortedModulos.reduce(
      (acc, modulo) => {
        const subcategoria = modulo.subcategoria ?? "null"
        if (!acc[subcategoria]) {
          acc[subcategoria] = []
        }
        acc[subcategoria].push(modulo)
        return acc
      },
      {} as Record<string, IModulo[]>,
    )

    // Construir subcategories
    const subcategories: SubcategoryGroup[] = Object.entries(groupedBySubcategory).map(
      ([subcategoria, subcatModulos]) => {
        const nodes: ModuloNode[] = subcatModulos.map((modulo) => {
          const level = modulo.path ? modulo.path.split("/").filter(Boolean).length - 1 : 0
          return {
            modulo,
            level,
          }
        })

        const displayName = subcategoria === "null" ? "General" : subcategoria

        return {
          subcategoria: subcategoria === "null" ? null : subcategoria,
          displayName,
          modulos: nodes,
        }
      },
    )

    // Ordenar subcategorías: "General" primero, luego alfabéticamente
    subcategories.sort((a, b) => {
      if (a.displayName === "General") return -1
      if (b.displayName === "General") return 1
      return a.displayName.localeCompare(b.displayName)
    })

    return {
      section,
      displayName: getSectionDisplayName(section),
      subcategories,
    }
  })

  // Ordenar secciones alfabéticamente
  return routeGroups.sort((a, b) => a.displayName.localeCompare(b.displayName))
}

export default function RoutesList({ modulos: initialModulos }: RoutesListProps) {
  const { routes, loading: routesLoading } = useProtectedRoutes()
  const modulos = initialModulos
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedModuloId, setSelectedModuloId] = useState<number | null>(null)
  const [showOnlyActive, setShowOnlyActive] = useState(true)
  const [showOnlyWithPath, setShowOnlyWithPath] = useState(true)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [moduloToDelete, setModuloToDelete] = useState<IModulo | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isDetalleModalOpen, setIsDetalleModalOpen] = useState(false)
  const [moduloDetalle, setModuloDetalle] = useState<IModulo | null>(null)
  const [loadingDetalle, setLoadingDetalle] = useState(false)
  const [deleteErrorMessage, setDeleteErrorMessage] = useState<string | null>(null)
  // Estado para los modales de crear módulo por ruta
  // const [createModalStates, setCreateModalStates] = useState<{ [key: string]: boolean }>({})

  // Función para obtener rutas sin módulos asociados
  const getRutasSinModulos = () => {
    const moduloPaths = modulos.map((modulo) => modulo.path).filter(Boolean)
    // Excluir rutas especiales: root (/) y assets
    const rutasExcluidas = ["/", "/assets"]
    return routes.filter((route) => {
      // Validar que no tenga módulo asociado y no esté en rutas excluidas
      if (moduloPaths.includes(route.path) || rutasExcluidas.includes(route.path)) {
        return false
      }
      
      // Contar las secciones (partes separadas por /)
      const pathParts = route.path.split("/").filter(Boolean)
      
      // Excluir rutas con parámetros dinámicos (que contienen [algo])
      const hasParams = pathParts.some(part => part.startsWith('[') && part.endsWith(']'))
      if (hasParams) {
        return false
      }

      // Excluir rutas que contengan un segmento que empiece con 'nuev'
      const hasNewSegment = pathParts.some(part => part.toLowerCase().startsWith('nuev'))
      if (hasNewSegment) {
        return false
      }
      
      // Incluir rutas con 2 o 3 secciones
      return pathParts.length === 2 || pathParts.length === 3
    })
  }

  // Función para obtener rutas válidas (2 o 3 secciones sin parámetros dinámicos)
  const getRutasValidas = () => {
    return routes.filter((route) => {
      // Excluir rutas especiales: root (/) y assets
      if (route.path === "/" || route.path === "/assets") {
        return false
      }
      
      // Contar las secciones (partes separadas por /)
      const pathParts = route.path.split("/").filter(Boolean)
      
      // Excluir rutas con parámetros dinámicos (que contienen [algo])
      const hasParams = pathParts.some(part => part.startsWith('[') && part.endsWith(']'))
      if (hasParams) {
        return false
      }

      // Excluir rutas que contengan un segmento que empiece con 'nuev'
      const hasNewSegment = pathParts.some(part => part.toLowerCase().startsWith('nuev'))
      if (hasNewSegment) {
        return false
      }
      
      // Incluir rutas con 2 o 3 secciones
      return pathParts.length === 2 || pathParts.length === 3
    })
  }

  // Función para verificar si una ruta tiene módulo asociado
  const tieneModuloAsociado = (routePath: string) => {
    return modulos.some((modulo) => modulo.path === routePath)
  }

  // Funciones para manejar los modales de crear módulo por ruta
  // const openCreateModal = (routePath: string) => {
  //   setCreateModalStates((prev) => ({ ...prev, [routePath]: true }))
  // }

  // const closeCreateModal = (routePath: string) => {
  //   setCreateModalStates((prev) => ({ ...prev, [routePath]: false }))
  //   handleModalClose()
  // }

  const handleEditModulo = (moduloId: number) => {
    setSelectedModuloId(moduloId)
    setIsEditModalOpen(true)
  }

  const handleDeleteModulo = (modulo: IModulo) => {
    setModuloToDelete(modulo)
    setIsDeleteModalOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!moduloToDelete) return

    setIsDeleting(true)
    setDeleteErrorMessage(null)
    try {
      const response = await deleteModulo(moduloToDelete.id_modulo)

        if (response.error) {
        // Manejar el error 409 (Conflict) - módulo tiene acciones activas
        if (response.statusCode === 409) {
          setDeleteErrorMessage(
            `No se puede eliminar el módulo porque tiene acciones activas asociadas. ` +
            `Primero debes eliminar o desactivar todas las ${moduloToDelete._count?.modulo_acciones || 'x'} acciones.`
          )
        } else {
          toast.error(response.message || 'Error al eliminar el módulo')
          setIsDeleteModalOpen(false)
          setModuloToDelete(null)
        }
      } else {
        toast.success(`El módulo "${moduloToDelete.nombre}" se eliminó correctamente`)
        // Recargar la página para actualizar los datos
        window.location.reload()
      }
    } catch {
      toast.error("No se pudo eliminar el módulo")
      setIsDeleteModalOpen(false)
      setModuloToDelete(null)
    } finally {
      setIsDeleting(false)
    }
  }

  const handleCancelDelete = () => {
    setIsDeleteModalOpen(false)
    setModuloToDelete(null)
    setDeleteErrorMessage(null)
  }

  const handleVerDetalles = async (moduloId: number) => {
    setLoadingDetalle(true)
    setIsDetalleModalOpen(true)
    setModuloDetalle(null)

    try {
      const response = await getModuloById(moduloId)

      if (response.error || !response.data) {
        toast.error(response.message)
        setIsDetalleModalOpen(false)
      } else {
        setModuloDetalle(response.data)
      }
    } catch {
      toast.error("No se pudieron cargar los detalles del módulo")
      setIsDetalleModalOpen(false)
    } finally {
      setLoadingDetalle(false)
    }
  }

  const handleCloseDetalle = () => {
    setIsDetalleModalOpen(false)
    setModuloDetalle(null)
  }

  const handleModalClose = () => {
    // Aquí podemos manejar el cierre sin necesidad de recargar
    // Los módulos ya vienen de la page
  }

  if (routesLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-gray-500">Cargando datos...</div>
      </div>
    )
  }

  const modulosActivos = modulos.filter((m) => m.activo)
  const totalAcciones = modulos.reduce((sum, m) => sum + (m._count?.modulo_acciones || 0), 0)
  const rutasValidas = getRutasValidas()
  const rutasSinModulos = getRutasSinModulos()
  const rutasConModulos = rutasValidas.filter((route) => tieneModuloAsociado(route.path))

  // Filtrar módulos según los toggles
  let modulosFiltrados = [...modulos]
  if (showOnlyActive) modulosFiltrados = modulosFiltrados.filter((m) => m.activo)
  if (showOnlyWithPath) modulosFiltrados = modulosFiltrados.filter((m) => !!m.path)

  const routeGroups = buildModuleHierarchy(modulosFiltrados)

  return (
    <motion.div
      className="w-full max-w-6xl mx-auto space-y-4 mb-10"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {/* Header con estadísticas */}
      <div className="flex flex-col space-y-3">
        {/* <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Gestión del Sistema</h2>
            <p className="text-muted-foreground text-sm">Administra rutas y módulos del sistema</p>
          </div>
        </div> */}

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.0 }}>
            <Card>
              <CardContent className="flex items-center gap-3 p-3">
                <Route className="h-5 w-5 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Rutas Totales</p>
                  <p className="text-lg font-bold">{rutasValidas.length}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.05 }}>
            <Card>
              <CardContent className="flex items-center gap-3 p-3">
                <Package className="h-5 w-5 text-green-600 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Con Módulo</p>
                  <p className="text-lg font-bold">{rutasConModulos.length}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }}>
            <Card>
              <CardContent className="flex items-center gap-3 p-3">
                <Eye className="h-5 w-5 text-yellow-600 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Sin Módulo</p>
                  <p className="text-lg font-bold">{rutasSinModulos.length}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.15 }}>
            <Card>
              <CardContent className="flex items-center gap-3 p-3">
                <EyeOff className="h-5 w-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Módulos Activos</p>
                  <p className="text-lg font-bold">{modulosActivos.length}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }}>
            <Card>
              <CardContent className="flex items-center gap-3 p-3">
                <Layers className="h-5 w-5 text-purple-600 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Acciones</p>
                  <p className="text-lg font-bold">{totalAcciones}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Vista unificada de rutas y módulos */}
        <div className="space-y-3">
          {/* Sección de rutas sin módulos */}
          {rutasSinModulos.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between w-full">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-yellow-700 text-sm">
                      <Route className="h-3.5 w-3.5" />
                      Rutas sin Módulo ({rutasSinModulos.length})
                    </CardTitle>
                    <CardDescription className="text-xs">Rutas que no tienen un módulo asociado</CardDescription>
                  </div>
                  <BulkCreateModulosModal rutasSinModulos={rutasSinModulos} />
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid gap-1.5">
                  <AnimatePresence initial={false}>
                    {rutasSinModulos.map((route, idx) => (
                      <motion.div
                        key={route.path}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2, delay: idx * 0.03 }}
                        whileHover={{ scale: 1.01 }}
                        className="flex items-center justify-between p-2 border rounded hover:bg-yellow-50 border-yellow-200"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full shrink-0"></div>
                          <span className="font-medium text-xs truncate">{route.name}</span>
                          <Badge variant="outline" className="font-mono text-[10px] py-0 h-4 shrink-0">
                            {route.path}
                          </Badge>
                        </div>
                        {/* <CreateModuloModal
                        isOpen={createModalStates[route.path] || false}
                        onOpenChange={(open) => {
                          if (open) {
                            openCreateModal(route.path)
                          } else {
                            closeCreateModal(route.path)
                          }
                        }}
                        initialPath={route.path}
                        triggerButton={
                          <Button
                            size="sm"
                            className="bg-yellow-600 hover:bg-yellow-700 h-6 text-xs shrink-0"
                            variant={"save"}
                          >
                            <Package className="w-3 h-3 mr-1" />
                            Crear
                          </Button>
                        }
                      /> */}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Código de colores para estados y secciones colapsables */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between w-full">
                <div className="flex-1">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Package className="h-3.5 w-3.5" />
                    Rutas con Módulos ({rutasConModulos.length})
                  </CardTitle>
                  <CardDescription className="text-xs mt-0.5">Organizados por secciones colapsables</CardDescription>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 text-xs bg-gray-50 px-2 py-1 rounded border">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 border-2 border-green-500 rounded"></div>
                      <span className="text-[10px] font-medium">Activo</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 border-2 border-red-500 rounded"></div>
                      <span className="text-[10px] font-medium">Inactivo</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium">Activos</span>
                    <Switch
                      className="border-2 border-gray-200 data-[state=unchecked]:bg-gray-200"
                      checked={showOnlyActive}
                      onCheckedChange={setShowOnlyActive}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium">Con ruta</span>
                    <Switch
                      className="border-2 border-gray-200 data-[state=unchecked]:bg-gray-200"
                      checked={showOnlyWithPath}
                      onCheckedChange={setShowOnlyWithPath}
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {modulosFiltrados.length > 0 ? (
                <Accordion
                  type="multiple"
                  defaultValue={routeGroups.map((g) => g.section)}
                  className="w-full space-y-2"
                >
                  {routeGroups.map((group) => (
                    <AccordionItem key={group.section} value={group.section} className="border rounded-lg px-1">
                      <AccordionTrigger className="px-3 py-2 hover:no-underline hover:bg-muted/30 rounded-t-lg">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <Layers className="h-4 w-4 text-primary" />
                          {group.displayName}
                          <Badge variant="secondary" className="text-[10px] h-5">
                            {group.subcategories.reduce((sum, sub) => sum + sub.modulos.length, 0)}
                          </Badge>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-1 pb-2 space-y-2">
                        {group.subcategories.map((subcategory, subIdx) => (
                          <motion.div
                            key={subcategory.displayName}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25, delay: subIdx * 0.04 }}
                            className="border rounded-md overflow-hidden"
                          >
                            <div className="bg-muted/50 px-3 py-2">
                              <div className="flex items-center gap-2 text-xs font-semibold">
                                <span className="text-gray-500">{subcategory.displayName}</span>
                                <Badge variant="outline" className="text-[10px]">
                                  {subcategory.modulos.length}
                                </Badge>
                              </div>
                            </div>
                            <Table>
                              <TableHeader>
                                <tr className="bg-muted/30">
                                  <TableHead className=""></TableHead>
                                  <TableHead className=""></TableHead>
                                  <TableHead className="text-xs">Módulo</TableHead>
                                  <TableHead className="text-xs">Ruta</TableHead>
                                  <TableHead className="text-xs w-[80px] text-center">Orden</TableHead>
                                  <TableHead className="text-xs w-[80px] text-center">Acciones</TableHead>
                                  <TableHead className=""></TableHead>
                                </tr>
                              </TableHeader>
                              <TableBody>
                                {subcategory.modulos.map((node, idx) => {
                                  const modulo = node.modulo
                                  return (
                                    <motion.tr
                                      key={modulo.id_modulo}
                                      initial={{ opacity: 0, y: 6 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={{ opacity: 0, y: -6 }}
                                      transition={{ duration: 0.2, delay: idx * 0.02 }}
                                      className={`hover:bg-muted/30 relative border-b transition-colors ${
                                        modulo.activo ? "border-l-green-500" : "border-l-red-500"
                                      }`}
                                    >
                                      <td className="absolute left-0 top-0 bottom-0 w-1 p-0">
                                        <div
                                          className={`h-full w-full ${modulo.activo ? "bg-green-500" : "bg-red-500"}`}
                                        ></div>
                                      </td>
                                      <TableCell className="py-2 pl-3">
                                        <ModuleIcon iconName={modulo.icono} className="w-4 h-4 text-primary" />
                                      </TableCell>
                                      <TableCell className="py-2">
                                        <div className="space-y-0.5" style={{ marginLeft: `${node.level * 8}px` }}>
                                          <div className="flex items-center gap-1">
                                            {node.level > 1 && (
                                              <span className="text-gray-400 font-mono text-xs">└─</span>
                                            )}
                                            <span className="font-semibold text-xs">{modulo.nombre}</span>
                                            <Badge variant="outline" className="text-[10px] h-4 px-1.5">
                                              {modulo.codigo}
                                            </Badge>
                                          </div>
                                          <p className="text-[10px] text-gray-600 line-clamp-1">{modulo.descripcion}</p>
                                        </div>
                                      </TableCell>
                                      <TableCell className="py-2">
                                        {modulo.path && (
                                          <Badge
                                            variant="outline"
                                            className="bg-blue-50 text-blue-700 border-blue-200 font-mono text-[10px] h-5"
                                          >
                                            {modulo.path}
                                          </Badge>
                                        )}
                                      </TableCell>
                                      <TableCell className="py-2 text-center text-xs">
                                        {modulo.orden_visualizacion}
                                      </TableCell>
                                      <TableCell className="py-2 text-center text-xs">
                                        {modulo._count?.modulo_acciones || 0}
                                      </TableCell>
                                      <TableCell className="py-2">
                                        <DropdownMenu>
                                          <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                                              <MoreHorizontal className="h-3.5 w-3.5" />
                                            </Button>
                                          </DropdownMenuTrigger>
                                          <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => handleVerDetalles(modulo.id_modulo)}>
                                              <Eye className="mr-2 h-4 w-4" />
                                              Ver detalles
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleEditModulo(modulo.id_modulo)}>
                                              <Edit className="mr-2 h-4 w-4" />
                                              Editar
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                              onClick={() => handleDeleteModulo(modulo)}
                                              className="text-red-600 focus:text-red-600"
                                            >
                                              <Trash2 className="mr-2 h-4 w-4" />
                                              Eliminar
                                            </DropdownMenuItem>
                                          </DropdownMenuContent>
                                        </DropdownMenu>
                                      </TableCell>
                                    </motion.tr>
                                  )
                                })}
                              </TableBody>
                            </Table>
                          </motion.div>
                        ))}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              ) : (
                <div className="text-center py-8 border rounded-md">
                  <Package className="mx-auto h-10 w-10 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No hay módulos</h3>
                  <p className="mt-1 text-xs text-gray-500">
                    {showOnlyActive
                      ? "No hay módulos activos. Desactiva el filtro para ver todos."
                      : "No se encontraron módulos."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Modales */}
        <AlertDialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Estás seguro de eliminar este módulo?</AlertDialogTitle>
              <AlertDialogDescription>
                {deleteErrorMessage ? (
                  <div className="space-y-3">
                    <div className="p-3 bg-red-50 border border-red-200 rounded text-red-900 text-sm">
                      {deleteErrorMessage}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Para poder eliminar este módulo, primero debes:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      <li>Ir a la sección de <strong>Acciones</strong></li>
                      <li>Buscar las acciones del módulo <strong>&ldquo;{moduloToDelete?.nombre}&rdquo;</strong></li>
                      <li>Eliminar o desactivar todas las acciones asociadas</li>
                      <li>Luego vuelve e intenta eliminar el módulo nuevamente</li>
                    </ul>
                  </div>
                ) : (
                  <>
                    Esta acción no se puede deshacer. El módulo <strong>&ldquo;{moduloToDelete?.nombre}&rdquo;</strong>
                    {moduloToDelete?._count?.modulo_acciones && moduloToDelete._count.modulo_acciones > 0
                      ? ` y sus ${moduloToDelete._count.modulo_acciones} acciones asociadas`
                      : ""} {" "}
                    serán eliminados permanentemente.
                  </>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={handleCancelDelete}>Cancelar</AlertDialogCancel>
              {!deleteErrorMessage && (
                <AlertDialogAction
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
                >
                  {isDeleting ? "Eliminando..." : "Eliminar"}
                </AlertDialogAction>
              )}
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <EditModuloModal
          open={isEditModalOpen}
          onOpenChange={(open) => {
            setIsEditModalOpen(open)
            if (!open) {
              setSelectedModuloId(null)
              handleModalClose()
            }
          }}
          moduloId={selectedModuloId}
        />
        <ModuloDetalleModal
          isOpen={isDetalleModalOpen}
          onClose={handleCloseDetalle}
          modulo={moduloDetalle}
          isLoading={loadingDetalle}
        />
      </div>
    </motion.div>
  )
}
