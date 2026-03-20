"use client";

import { useState } from "react";
import { Search, X, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";

interface ItemCatalogo {
  id: string | number;
  nombre: string;
  descripcion?: string;
  codigo?: string;
  [key: string]: string | number | boolean | undefined;
}

interface ModalBuscadorCatalogoProps {
  trigger: React.ReactNode;
  title: string;
  description: string;
  placeholder: string;
  items: ItemCatalogo[];
  selectedItems?: ItemCatalogo[];
  onSelect: (item: ItemCatalogo) => void;
  onDeselect?: (item: ItemCatalogo) => void;
  multiple?: boolean;
  searchFields: (keyof ItemCatalogo)[];
  displayFormat: (item: ItemCatalogo) => string;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ModalBuscadorCatalogo({
  trigger,
  title,
  description,
  placeholder,
  items,
  selectedItems = [],
  onSelect,
  onDeselect,
  multiple = false,
  searchFields,
  displayFormat,
  isOpen,
  onOpenChange,
}: ModalBuscadorCatalogoProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<ItemCatalogo[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = () => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      setHasSearched(true);
      return;
    }

    const filtered = items.filter((item) =>
      searchFields.some((field) =>
        String(item[field])
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      )
    );

    setSearchResults(filtered);
    setHasSearched(true);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setSearchResults([]);
    setHasSearched(false);
  };

  const isSelected = (item: ItemCatalogo) => {
    return selectedItems.some((selected) => selected.id === item.id);
  };

  const handleItemClick = (item: ItemCatalogo) => {
    if (multiple) {
      if (isSelected(item)) {
        onDeselect?.(item);
      } else {
        onSelect(item);
      }
    } else {
      onSelect(item);
      onOpenChange?.(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 flex-1 flex flex-col">
          {/* Buscador */}
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                placeholder={placeholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full"
              />
            </div>
            <Button onClick={handleSearch} size="sm">
              <Search className="h-4 w-4 mr-2" />
              Buscar
            </Button>
            {(searchTerm || hasSearched) && (
              <Button onClick={handleClearSearch} variant="outline" size="sm">
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Elementos seleccionados */}
          {multiple && selectedItems.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Seleccionados:</Label>
              <div className="flex flex-wrap gap-2">
                {selectedItems.map((item) => (
                  <Badge
                    key={item.id}
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {displayFormat(item)}
                    <X
                      className="h-3 w-3 cursor-pointer hover:text-red-500"
                      onClick={() => onDeselect?.(item)}
                    />
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Resultados */}
          <div className="flex-1 flex flex-col">
            <Label className="text-sm font-medium mb-2">
              {hasSearched
                ? `Resultados (${searchResults.length})`
                : "Escribe en el buscador y presiona 'Buscar' para ver resultados"}
            </Label>
            
            <ScrollArea className="flex-1 border rounded-md">
              {hasSearched ? (
                searchResults.length > 0 ? (
                  <div className="p-2 space-y-1">
                    {searchResults.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3 rounded cursor-pointer border transition-colors ${
                          isSelected(item)
                            ? "bg-primary/10 border-primary"
                            : "hover:bg-muted border-transparent"
                        }`}
                        onClick={() => handleItemClick(item)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="font-medium">{displayFormat(item)}</div>
                            {item.descripcion && (
                              <div className="text-sm text-muted-foreground">
                                {item.descripcion}
                              </div>
                            )}
                            {item.codigo && (
                              <div className="text-xs text-muted-foreground">
                                Código: {item.codigo}
                              </div>
                            )}
                          </div>
                          {isSelected(item) && (
                            <Check className="h-4 w-4 text-primary" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground">
                    <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No se encontraron resultados para &quot;{searchTerm}&quot;</p>
                    <p className="text-sm">Intenta con otros términos de búsqueda</p>
                  </div>
                )
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Ingresa un término de búsqueda</p>
                  <p className="text-sm">Escribe lo que buscas y presiona &apos;Buscar&apos;</p>
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}