'use client';

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Trash2, AlertTriangle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { ButtonLoader } from "@/components/shared/Loaders";
import { deleteEmpresa } from "@/actions/empresaActions";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface DeleteEmpresasProps {
    empresa: {
        id_empresa: number;
        codigo: string;
        nombre: string;
    };
    isDeleteModalOpen: boolean;
    setIsDeleteModalOpen: (open: boolean) => void;
}

export const DeleteEmpresasModal = ({ empresa, isDeleteModalOpen, setIsDeleteModalOpen }: DeleteEmpresasProps) => {
    const { toast } = useToast();
    const queryClient = useQueryClient();

    // Mutation para eliminar empresa
    const deleteMutation = useMutation({
        mutationFn: (id: number) => deleteEmpresa(id),
        onSuccess: (result) => {
            if (result.error) {
                toast({
                    title: 'Error',
                    description: result.message,
                    variant: 'destructive',
                });
            } else {
                toast({
                    title: 'Entidad eliminada',
                    description: result.message,
                });
                queryClient.invalidateQueries({ queryKey: ['empresas'] });
                setIsDeleteModalOpen(false);
            }
        },
        onError: () => {
            toast({
                title: 'Error',
                description: 'Ocurrió un error al eliminar la entidad.',
                variant: 'destructive',
            });
        }
    });

    const handleDelete = () => {
        deleteMutation.mutate(empresa.id_empresa);
    };

    return (
        <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center text-red-600">
                        <AlertTriangle className="w-5 h-5 mr-2" />
                        Confirmar eliminación
                    </DialogTitle>
                    <DialogDescription className="text-left">
                        ¿Estás seguro de que deseas eliminar la entidad &quot;{empresa?.nombre}&quot;?
                        <br />
                        <br />
                        <span className="font-medium text-gray-700">
                            Código: {empresa?.codigo}
                        </span>
                        <br />
                        <br />
                        <span className="text-red-600 font-medium">
                            Esta acción no se puede deshacer.
                        </span>
                    </DialogDescription>
                </DialogHeader>

                <DialogFooter className="gap-2">
                    <DialogClose asChild>
                        <Button variant="outline" disabled={deleteMutation.isPending}>
                            Cancelar
                        </Button>
                    </DialogClose>
                    <Button
                        variant="destructive"
                        disabled={deleteMutation.isPending}
                        onClick={handleDelete}
                    >
                        {deleteMutation.isPending ? (
                            <div className="flex items-center justify-center">
                                <ButtonLoader size="sm" />
                                <span className="ml-2">Eliminando...</span>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center">
                                <Trash2 className="w-4 h-4 mr-2" />
                                Eliminar entidad
                            </div>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
