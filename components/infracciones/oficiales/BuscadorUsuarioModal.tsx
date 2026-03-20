"use client";

import { useState, useEffect } from "react";
import { Search, Loader2, CheckCircle2, User, Hash, Mail, ChevronLeft, ChevronRight } from "lucide-react";
import { IUsuarioActivo } from "@/interfaces/usuarioActivoInterface";
import { getUsuariosActivos } from "@/actions/usuariosActivosActions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface BuscadorUsuarioModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectUsuario: (usuario: IUsuarioActivo) => void;
  usuarioSeleccionado?: IUsuarioActivo | null;
}

type SearchMode = "nombre" | "numero_empleado" | "email";

export function BuscadorUsuarioModal({
  open,
  onOpenChange,
  onSelectUsuario,
  usuarioSeleccionado,
}: BuscadorUsuarioModalProps) {
  const [busqueda, setBusqueda] = useState("");
  const [resultados, setResultados] = useState<IUsuarioActivo[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [cargandoInicial, setCargandoInicial] = useState(false);
  const [searchMode, setSearchMode] = useState<SearchMode>("nombre");
  
  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 10;

  // Cargar datos iniciales al abrir el modal y resetear al cerrar
  useEffect(() => {
    if (open) {
      if (resultados.length === 0 && !busqueda) {
        cargarUsuariosInicial();
      }
    } else {
      // Resetear todos los campos cuando se cierra el modal
      setBusqueda("");
      setResultados([]);
      setCurrentPage(1);
      setTotalItems(0);
      setSearchMode("nombre");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const cargarUsuariosInicial = async () => {
    setCargandoInicial(true);
    try {
      const res = await getUsuariosActivos(1, pageSize);
      if (res && !res.error) {
        setResultados(res.data || []);
        setTotalItems(res.total || 0);
        setCurrentPage(1);
        console.log("✅ Usuarios activos cargados:", res.data?.length || 0);
      }
    } catch (error) {
      console.error("❌ Error cargando usuarios iniciales:", error);
      setResultados([]);
    } finally {
      setCargandoInicial(false);
    }
  };

  const buscarUsuarios = async () => {
    if (busqueda.trim().length < 2) {
      return;
    }

    setIsSearching(true);
    try {
      const searchParams: Record<string, string> = {};
      
      // Asignar el parámetro de búsqueda según el modo
      if (searchMode === "nombre") {
        searchParams.nombre = busqueda;
      } else if (searchMode === "numero_empleado") {
        searchParams.numero_empleado = busqueda;
      } else if (searchMode === "email") {
        searchParams.email = busqueda;
      }

      const res = await getUsuariosActivos(1, pageSize, searchParams);
      
      if (!res || res.error) {
        console.error("❌ Error al obtener usuarios:", res?.message);
        setResultados([]);
        setTotalItems(0);
      } else {
        setResultados(res.data || []);
        setTotalItems(res.total || 0);
        setCurrentPage(1);
        console.log(`✅ Búsqueda realizada: ${res.data?.length || 0} resultado(s)`);
      }
    } catch (err) {
      console.error("❌ Error buscando usuarios:", err);
      setResultados([]);
      setTotalItems(0);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectUsuario = (usuario: IUsuarioActivo) => {
    onSelectUsuario(usuario);
    onOpenChange(false);
    setBusqueda("");
    setResultados([]);
    setCurrentPage(1);
  };

  const getNombreCompleto = (usuario: IUsuarioActivo) => {
    return `${usuario.nombre} ${usuario.apellido_paterno} ${usuario.apellido_materno}`;
  };

  const handlePreviousPage = async () => {
    if (currentPage > 1) {
      const newPage = currentPage - 1;
      setCurrentPage(newPage);
      
      if (!busqueda) {
        setIsSearching(true);
        try {
          const res = await getUsuariosActivos(newPage, pageSize);
          if (res && !res.error) {
            setResultados(res.data || []);
          }
        } catch (error) {
          console.error("❌ Error cargando página anterior:", error);
        } finally {
          setIsSearching(false);
        }
      }
    }
  };

  const handleNextPage = async () => {
    const maxPage = Math.ceil(totalItems / pageSize);
    if (currentPage < maxPage) {
      const newPage = currentPage + 1;
      setCurrentPage(newPage);
      
      if (!busqueda) {
        setIsSearching(true);
        try {
          const res = await getUsuariosActivos(newPage, pageSize);
          if (res && !res.error) {
            setResultados(res.data || []);
          }
        } catch (error) {
          console.error("❌ Error cargando siguiente página:", error);
        } finally {
          setIsSearching(false);
        }
      }
    }
  };

  const getPlaceholder = () => {
    switch (searchMode) {
      case "numero_empleado":
        return "Ingresa el número de empleado";
      case "email":
        return "Ingresa el correo electrónico";
      case "nombre":
      default:
        return "Ingresa el nombre del usuario";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Buscar Usuario del Sistema</DialogTitle>
          <DialogDescription>
            {searchMode === "numero_empleado" && "Busque por número de empleado"}
            {searchMode === "email" && "Busque por correo electrónico"}
            {searchMode === "nombre" && "Busque por nombre o apellidos"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          {/* Selector de modo de búsqueda */}
          <div className="flex items-center gap-2">
            <div className="text-xs text-muted-foreground">Buscar por:</div>
            <div className="flex gap-2 flex-wrap">
              <Button 
                size="sm" 
                variant={searchMode === "nombre" ? "default" : "outline"} 
                onClick={() => setSearchMode("nombre")}
              >
                <User className="h-4 w-4 mr-2" />
                Nombre
              </Button>
              <Button 
                size="sm" 
                variant={searchMode === "numero_empleado" ? "default" : "outline"} 
                onClick={() => setSearchMode("numero_empleado")}
              >
                <Hash className="h-4 w-4 mr-2" />
                N° Empleado
              </Button>
              <Button 
                size="sm" 
                variant={searchMode === "email" ? "default" : "outline"} 
                onClick={() => setSearchMode("email")}
              >
                <Mail className="h-4 w-4 mr-2" />
                Email
              </Button>
            </div>
          </div>

          {/* Campo de búsqueda */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={getPlaceholder()}
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && busqueda.trim().length >= 2 && !isSearching) {
                    buscarUsuarios();
                  }
                }}
                className="pl-10"
              />
            </div>
            <Button
              onClick={buscarUsuarios}
              disabled={isSearching || busqueda.trim().length < 2}
            >
              {isSearching ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Buscando...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Buscar
                </>
              )}
            </Button>
          </div>

          {/* Usuario seleccionado actualmente */}
          {usuarioSeleccionado && (
            <Card className="p-4 bg-primary/5 border-primary/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className="font-mono text-xs">
                        {usuarioSeleccionado.numero_empleado}
                      </Badge>
                      <p className="font-medium">
                        {getNombreCompleto(usuarioSeleccionado)}
                      </p>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {usuarioSeleccionado.nombre_usuario} • {usuarioSeleccionado.email}
                    </p>
                  </div>
                </div>
                <Badge variant="default">Seleccionado</Badge>
              </div>
            </Card>
          )}

          {/* Resultados de búsqueda o lista inicial */}
          {cargandoInicial ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Cargando usuarios...</p>
              </div>
            </div>
          ) : (
            <>
              <div className="overflow-y-auto space-y-2 flex-1">
                {resultados.length > 0 ? (
                  <>
                    <p className="text-sm text-muted-foreground mb-2">
                      {resultados.length} resultado(s) encontrado(s)
                    </p>
                    {resultados.map((usuario) => {
                      const isSelected = usuarioSeleccionado?.id_usuario === usuario.id_usuario;
                      return (
                        <Card
                          key={usuario.id_usuario}
                          className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                            isSelected 
                              ? "border-primary bg-primary/5" 
                              : "hover:border-primary/50"
                          }`}
                          onClick={() => handleSelectUsuario(usuario)}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-2">
                                <Badge variant="outline" className="font-mono text-xs">
                                  {usuario.numero_empleado}
                                </Badge>
                                <p className="font-medium truncate">
                                  {getNombreCompleto(usuario)}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-sm text-muted-foreground">
                                  <span className="font-medium">Usuario:</span> {usuario.nombre_usuario}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  <span className="font-medium">Email:</span> {usuario.email}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  <span className="font-medium">Puesto:</span> {usuario.puesto} - {usuario.departamento}
                                </p>
                              </div>
                            </div>
                            {isSelected && (
                              <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                            )}
                          </div>
                        </Card>
                      );
                    })}
                  </>
                ) : busqueda && !isSearching ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No se encontraron resultados</p>
                    <p className="text-sm mt-1">Intente con otros términos de búsqueda</p>
                  </div>
                ) : !busqueda ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Search className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Ingrese al menos 2 caracteres para buscar</p>
                  </div>
                ) : null}
              </div>

              {/* Paginación */}
              {!busqueda && totalItems > pageSize && (
                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="text-sm text-muted-foreground">
                    Página {currentPage} de {Math.ceil(totalItems / pageSize)} ({totalItems} total)
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handlePreviousPage}
                      disabled={currentPage === 1 || isSearching}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleNextPage}
                      disabled={currentPage >= Math.ceil(totalItems / pageSize) || isSearching}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
