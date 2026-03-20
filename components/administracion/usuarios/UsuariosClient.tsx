"use client";

import { useState, useEffect } from "react";
import { IUsuarioWithCount } from "@/interfaces/usuarioInterfaces";
import { getUsuarios } from "@/actions/usuarioActions";
import { UsuariosDataTable } from "./UsuariosDataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import CreateUsuarioModal from "./CreateUsuarioModal";
import { ErrorState } from "@/components/shared/ErrorState";
import { Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const DEFAULT_PAGE_SIZE = 10;

type SearchBy = 'numero_empleado' | 'email' | 'nombre';

export function UsuariosClient() {
  const [data, setData] = useState<IUsuarioWithCount[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchBy, setSearchBy] = useState<SearchBy>("nombre");
  const [activeSearch, setActiveSearch] = useState<{ term: string; by: SearchBy } | null>(null);

  async function fetchData(page: number, search?: string, searchField?: SearchBy) {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await getUsuarios(page, DEFAULT_PAGE_SIZE, search, searchField);
      
      if (response.error) {
        setError(response.message);
        setData([]);
        setTotal(0);
      } else {
        setData(response.data || []);
        setTotal(response.total || 0);
        setCurrentPage(page);
      }
    } catch (err) {
      console.error("Error fetching usuarios:", err);
      setError("Error al cargar los usuarios");
      setData([]);
      setTotal(0);
    } finally {
      setIsLoading(false);
    }
  }

  async function refreshData() {
    await fetchData(currentPage, activeSearch?.term, activeSearch?.by);
  }

  function handleSearch() {
    if (searchTerm.trim()) {
      setActiveSearch({ term: searchTerm, by: searchBy });
      fetchData(1, searchTerm, searchBy);
    } else {
      handleClearSearch();
    }
  }

  function handleClearSearch() {
    setSearchTerm("");
    setActiveSearch(null);
    fetchData(1);
  }

  function handlePageChange(page: number) {
    fetchData(page, activeSearch?.term, activeSearch?.by);
  }

  useEffect(() => {
    fetchData(1);
  }, []);

  if (error && !isLoading) {
    return <ErrorState message={error} />;
  }

  if (isLoading && data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Cargando usuarios...</p>
      </div>
    );
  }

  return (
    <div className="relative w-full space-y-6">
      <PageHeader
        title="Gestión de Usuarios"
        description="Administra los usuarios del sistema"
        icon="Users"
      >
        <CreateUsuarioModal onSuccess={refreshData} />
      </PageHeader>

      <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <Select value={searchBy} onValueChange={(value) => setSearchBy(value as SearchBy)}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="nombre">Nombre</SelectItem>
              <SelectItem value="numero_empleado">N° Empleado</SelectItem>
              <SelectItem value="email">Email</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={`Buscar por ${searchBy === 'numero_empleado' ? 'número de empleado' : searchBy === 'email' ? 'email' : 'nombre'}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-9"
              />
            </div>
            <Button onClick={handleSearch} disabled={!searchTerm.trim() || isLoading}>
              Buscar
            </Button>
            {activeSearch && (
              <Button variant="outline" onClick={handleClearSearch} disabled={isLoading}>
                Limpiar
              </Button>
            )}
          </div>
        </div>
        {activeSearch && (
          <div className="mt-3 text-sm text-muted-foreground">
            Mostrando resultados para: <span className="font-medium">{activeSearch.term}</span> en{" "}
            <span className="font-medium">
              {activeSearch.by === 'numero_empleado' ? 'Número de empleado' : activeSearch.by === 'email' ? 'Email' : 'Nombre'}
            </span>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <UsuariosDataTable 
          data={data} 
          uppercaseFields={false}
          onDataChange={refreshData}
          onPageChange={handlePageChange}
          currentPage={currentPage}
          totalItems={total}
          pageSize={DEFAULT_PAGE_SIZE}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
