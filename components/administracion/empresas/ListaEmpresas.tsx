'use client';

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { IEmpresaWithSubscripciones } from "@/interfaces/empresaInterfaces";
import { Building, Calendar, Code, FileText, Tag, Edit, Trash2, AlertCircle } from "lucide-react";
import { CreateEmpresasModal } from "./CreateEmpresas";
import { UpdateEmpresasModal } from "./UpdateEmpresas";
import { DeleteEmpresasModal } from "./DeleteEmpresas";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";

interface ListaEmpresasProps {
    // Define las props que necesites
    empresas: IEmpresaWithSubscripciones[];
}

export const ListaEmpresas = ({ empresas }: ListaEmpresasProps) => {
    // Agregar empresa (modal)
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    // Editar empresa (modal)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [empresaToEdit, setEmpresaToEdit] = useState<IEmpresaWithSubscripciones | null>(null);
    // Eliminar empresa (modal de confirmación)
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [empresaToDelete, setEmpresaToDelete] = useState<IEmpresaWithSubscripciones | null>(null);

    const handleEditEmpresa = (empresa: IEmpresaWithSubscripciones) => {
        setEmpresaToEdit(empresa);
        setIsEditModalOpen(true);
    };

    const handleDeleteEmpresa = (empresa: IEmpresaWithSubscripciones) => {
        setEmpresaToDelete(empresa);
        setIsDeleteModalOpen(true);
    };

    return (
        <div>
            <PageHeader
                title="Gestión de Entidades"
                description="Administra las entidades del sistema"
                icon="Building"
            >
                <CreateEmpresasModal
                    isAddModalOpen={isAddModalOpen}
                    setIsAddModalOpen={setIsAddModalOpen}
                />
            </PageHeader>

            <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                initial="hidden"
                animate="visible"
                variants={{
                    hidden: { opacity: 0 },
                    visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
                }}
            >
                <AnimatePresence>
                    {empresas.map((empresa) => (
                        <motion.div
                            key={empresa.id_empresa}
                            className="bg-white p-6 rounded-xl border border-stone-200 shadow-sm hover:shadow-md"
                            variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.3 } } }}
                            exit={{ opacity: 0, y: 20 }}
                            whileHover={{ y: -4, scale: 1.01 }}
                        >
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center">
                                <div className="bg-amber-100 p-2 rounded-lg mr-3">
                                    <Building className="w-6 h-6 text-amber-700" />
                                </div>
                                <h3 className="font-semibold text-lg text-stone-800">{empresa.nombre}</h3>
                            </div>
                            <div className={`px-2 py-1 rounded-full text-xs font-medium ${empresa.activa
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                                }`}>
                                {empresa.activa ? 'Activa' : 'Inactiva'}
                            </div>
                        </div>

                        <div className="space-y-3 text-stone-700">
                            <div className="flex items-center">
                                <div className="bg-stone-100 p-1.5 rounded mr-2">
                                    <Code className="w-4 h-4 text-stone-600" />
                                </div>
                                <span className="text-sm">Código: </span>
                                <span className="font-medium ml-1">{empresa.codigo}</span>
                            </div>

                            <div className="flex items-center">
                                <div className="bg-stone-100 p-1.5 rounded mr-2">
                                    <Tag className="w-4 h-4 text-stone-600" />
                                </div>
                                <span className="text-sm">Tipo: </span>
                                <span className="font-medium ml-1 capitalize">{empresa.tipo}</span>
                            </div>

                            <div className="flex items-center">
                                <div className="bg-stone-100 p-1.5 rounded mr-2">
                                    <FileText className="w-4 h-4 text-stone-600" />
                                </div>
                                <span className="text-sm">Subscripciones: </span>
                                <span className={`font-medium ml-1 ${(empresa.subscripciones?.length ?? 0) === 0 ? 'text-red-600' : ''}`}>
                                    {empresa.subscripciones?.length ?? 0}
                                </span>
                                {(empresa.subscripciones?.length ?? 0) === 0 && (
                                    <AlertCircle className="w-4 h-4 text-red-500 ml-2" />
                                )}
                            </div>

                            <div className="flex items-center">
                                <div className="bg-stone-100 p-1.5 rounded mr-2">
                                    <Calendar className="w-4 h-4 text-stone-600" />
                                </div>
                                <span className="text-sm">Creada: </span>
                                <span className="font-medium ml-1">
                                    {new Date(empresa.fecha_creacion).toLocaleDateString()}
                                </span>
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-stone-100 flex justify-between items-center">
                            <div className="flex space-x-2">
                                <motion.div whileTap={{ scale: 0.97 }}>
                                    <Button
                                        onClick={() => handleEditEmpresa(empresa)}
                                        title={(empresa.subscripciones?.length ?? 0) === 0 ? "Debe agregar suscripciones primero" : ""}
                                    >
                                        <Edit className="w-4 h-4 mr-1" />
                                        Editar
                                    </Button>
                                </motion.div>
                                {empresa.activa && (empresa.subscripciones?.length ?? 0) > 0 && (
                                    <motion.div whileTap={{ scale: 0.97 }}>
                                        <Button
                                            onClick={() => handleDeleteEmpresa(empresa)}
                                        >
                                            <Trash2 className="w-4 h-4 mr-1" />
                                            Eliminar
                                        </Button>
                                    </motion.div>
                                )}
                            </div>

                            <div className={`w-2 h-2 rounded-full ${empresa.activa ? 'bg-green-500' : 'bg-red-500'
                                }`}></div>
                        </div>
                    </motion.div>
                ))}
                </AnimatePresence>
            </motion.div>

            {empresas.length === 0 && (
                <motion.div
                    className="bg-white p-8 rounded-xl border border-stone-200 shadow-sm text-center"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                >
                    <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Building className="w-8 h-8 text-amber-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-stone-800 mb-2">No hay entidades registradas</h3>
                    <p className="text-stone-600 mb-4">No se encontraron entidades en el sistema.</p>
                    <Button onClick={() => setIsAddModalOpen(true)}>
                        Agregar primera entidad
                    </Button>
                </motion.div>
            )}

            {/* Modal de edición */}
            {empresaToEdit && (
                <UpdateEmpresasModal
                    empresa={{
                        id_empresa: empresaToEdit.id_empresa,
                        codigo: empresaToEdit.codigo,
                        nombre: empresaToEdit.nombre,
                        tipo: empresaToEdit.tipo,
                        activa: empresaToEdit.activa,
                        configuracion: {
                            timezone: empresaToEdit.configuracion.timezone || '',
                            currency: empresaToEdit.configuracion.currency || '',
                            language: empresaToEdit.configuracion.language || '',
                            fiscal_year_start: empresaToEdit.configuracion.fiscal_year_start || '',
                        }
                    }}
                    isEditModalOpen={isEditModalOpen}
                    setIsEditModalOpen={setIsEditModalOpen}
                />
            )}

            {/* Modal de eliminación */}
            {empresaToDelete && (
                <DeleteEmpresasModal
                    empresa={{
                        id_empresa: empresaToDelete.id_empresa,
                        codigo: empresaToDelete.codigo,
                        nombre: empresaToDelete.nombre,
                    }}
                    isDeleteModalOpen={isDeleteModalOpen}
                    setIsDeleteModalOpen={setIsDeleteModalOpen}
                />
            )}
        </div>
    );
}
