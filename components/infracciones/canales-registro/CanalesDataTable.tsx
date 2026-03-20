"use client";

import { useState } from "react";
import { Edit2, Trash2, MoreHorizontal, CheckCircle, XCircle, Hash, Tag, Layers } from "lucide-react";
import { IGetCanalRegistroResponse } from "@/interfaces/canalesRegistroInterface";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DeleteCanalModal } from "@/components/infracciones/canales-registro/DeleteCanalModal";
import { EditCanalModal } from "@/components/infracciones/canales-registro/EditCanalModal";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Props {
  data: IGetCanalRegistroResponse[];
  onDataChange: () => void;
}

export function CanalesDataTable({ data, onDataChange }: Props) {
  const [selected, setSelected] = useState<IGetCanalRegistroResponse | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <div>
      <div className="bg-card p-4 rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <div className="flex items-center gap-2">
                  <Hash className="h-4 w-4" />
                  <span>Código</span>
                </div>
              </TableHead>
              <TableHead>
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  <span>Nombre</span>
                </div>
              </TableHead>
              <TableHead>
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4" />
                  <span>Tipo</span>
                </div>
              </TableHead>
              <TableHead>Activo</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data && data.length ? (
              data.map((item) => (
                <TableRow key={item.idCanalRegistro}>
                  <TableCell className="font-mono">{item.codigo}</TableCell>
                  <TableCell>{item.nombre}</TableCell>
                  <TableCell>{item.tipoCanal}</TableCell>
                  <TableCell>
                    {item.activo ? (
                      <Badge variant="success_outline">
                        <CheckCircle className="h-4 w-4" />
                        <span className="text-sm">Activo</span>
                      </Badge>
                    ) : (
                      <Badge variant="destructive_outline">
                        <XCircle className="h-4 w-4" />
                        <span className="text-sm">Inactivo</span>
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Abrir menú</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => { setSelected(item); setIsEditOpen(true); }}
                        >
                          <Edit2 className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => { setSelected(item); setIsDeleteOpen(true); }}
                          className="text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell className="text-center" colSpan={5}>No se encontraron canales.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {selected && (
        <EditCanalModal isOpen={isEditOpen} onOpenChange={setIsEditOpen} canal={selected} onSuccess={() => { setIsEditOpen(false); onDataChange(); }} />
      )}

      {selected && (
        <DeleteCanalModal isOpen={isDeleteOpen} onOpenChange={setIsDeleteOpen} canal={selected} onSuccess={() => { setIsDeleteOpen(false); onDataChange(); }} />
      )}
    </div>
  );
}

export default CanalesDataTable;
