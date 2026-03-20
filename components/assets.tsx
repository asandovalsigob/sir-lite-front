"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { 
    Save, 
    Trash2, 
    Download, 
    Upload, 
    Edit, 
    Search, 
    Plus,
    AlertCircle,
    Info,
    CheckCircle,
    XCircle
} from "lucide-react";

function Assets() {
    return (
        <div className="w-full space-y-12 mb-12">
            {/* Header */}
            <div className="space-y-2">
                <h1 className="text-4xl font-bold">Assets Library</h1>
                <p className="text-muted-foreground">
                    Componentes UI personalizados de shadcn/ui con todas sus variantes y tipos
                </p>
            </div>

            {/* Buttons Section */}
            <section className="space-y-6 border pb-6 p-5">
                <div>
                    <h2 className="text-3xl font-semibold mb-2">Botones</h2>
                    <p className="text-muted-foreground">
                        Todas las variantes disponibles del componente Button
                    </p>
                </div>

                {/* Button Variants */}
                <div className="space-y-8">
                    {/* Default Variant */}
                    <div className="space-y-3">
                        <h3 className="text-xl font-medium">Default (Accent)</h3>
                        <div className="flex flex-wrap gap-4 items-center">
                            <Button size="sm">Small Button</Button>
                            <Button>Default Button</Button>
                            <Button size="lg">Large Button</Button>
                            <Button size="icon"><Plus /></Button>
                            <Button disabled>Disabled Button</Button>
                        </div>
                    </div>

                    {/* Destructive Variant */}
                    <div className="space-y-3">
                        <h3 className="text-xl font-medium">Destructive</h3>
                        <div className="flex flex-wrap gap-4 items-center">
                            <Button variant="destructive" size="sm">
                                <Trash2 />
                                Small Delete
                            </Button>
                            <Button variant="destructive">
                                <Trash2 />
                                Delete
                            </Button>
                            <Button variant="destructive" size="lg">
                                <Trash2 />
                                Large Delete
                            </Button>
                            <Button variant="destructive" size="icon">
                                <Trash2 />
                            </Button>
                            <Button variant="destructive" disabled>Disabled</Button>
                        </div>
                    </div>

                    {/* Save Variant (Custom) */}
                    <div className="space-y-3">
                        <h3 className="text-xl font-medium">Save (Custom Variant)</h3>
                        <div className="flex flex-wrap gap-4 items-center">
                            <Button variant="save" size="sm">
                                <Save />
                                Small Save
                            </Button>
                            <Button variant="save">
                                <Save />
                                Save Changes
                            </Button>
                            <Button variant="save" size="lg">
                                <Save />
                                Large Save
                            </Button>
                            <Button variant="save" size="icon">
                                <Save />
                            </Button>
                            <Button variant="save" disabled>Disabled</Button>
                        </div>
                    </div>

                    {/* Outline Variant */}
                    <div className="space-y-3">
                        <h3 className="text-xl font-medium">Outline</h3>
                        <div className="flex flex-wrap gap-4 items-center">
                            <Button variant="outline" size="sm">
                                <Download />
                                Small
                            </Button>
                            <Button variant="outline">
                                <Download />
                                Download
                            </Button>
                            <Button variant="outline" size="lg">
                                <Upload />
                                Large Upload
                            </Button>
                            <Button variant="outline" size="icon">
                                <Edit />
                            </Button>
                            <Button variant="outline" disabled>Disabled</Button>
                        </div>
                    </div>

                    {/* Secondary Variant */}
                    <div className="space-y-3">
                        <h3 className="text-xl font-medium">Secondary</h3>
                        <div className="flex flex-wrap gap-4 items-center">
                            <Button variant="secondary" size="sm">Small</Button>
                            <Button variant="secondary">Secondary Button</Button>
                            <Button variant="secondary" size="lg">Large</Button>
                            <Button variant="secondary" size="icon">
                                <Search />
                            </Button>
                            <Button variant="secondary" disabled>Disabled</Button>
                        </div>
                    </div>

                    {/* Ghost Variant */}
                    <div className="space-y-3">
                        <h3 className="text-xl font-medium">Ghost</h3>
                        <div className="flex flex-wrap gap-4 items-center">
                            <Button variant="ghost" size="sm">Small Ghost</Button>
                            <Button variant="ghost">Ghost Button</Button>
                            <Button variant="ghost" size="lg">Large Ghost</Button>
                            <Button variant="ghost" size="icon">
                                <Plus />
                            </Button>
                            <Button variant="ghost" disabled>Disabled</Button>
                        </div>
                    </div>

                    {/* Link Variant */}
                    <div className="space-y-3">
                        <h3 className="text-xl font-medium">Link</h3>
                        <div className="flex flex-wrap gap-4 items-center">
                            <Button variant="link" size="sm">Small Link</Button>
                            <Button variant="link">Link Button</Button>
                            <Button variant="link" size="lg">Large Link</Button>
                            <Button variant="link" disabled>Disabled Link</Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Inputs Section */}
            <section className="space-y-6">
                <div>
                    <h2 className="text-3xl font-semibold mb-2">Inputs</h2>
                    <p className="text-muted-foreground">
                        Diferentes tipos de inputs con estados y variantes
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Text Input */}
                    <div className="space-y-2">
                        <Label htmlFor="text">Text Input</Label>
                        <Input 
                            id="text"
                            type="text" 
                            placeholder="Ingresa texto aquí..." 
                        />
                    </div>

                    {/* Email Input */}
                    <div className="space-y-2">
                        <Label htmlFor="email">Email Input</Label>
                        <Input 
                            id="email"
                            type="email" 
                            placeholder="correo@ejemplo.com" 
                        />
                    </div>

                    {/* Password Input */}
                    <div className="space-y-2">
                        <Label htmlFor="password">Password Input</Label>
                        <Input 
                            id="password"
                            type="password" 
                            placeholder="••••••••" 
                        />
                    </div>

                    {/* Number Input */}
                    <div className="space-y-2">
                        <Label htmlFor="number">Number Input</Label>
                        <Input 
                            id="number"
                            type="number" 
                            placeholder="123" 
                        />
                    </div>

                    {/* Date Input */}
                    <div className="space-y-2">
                        <Label htmlFor="date">Date Input</Label>
                        <Input 
                            id="date"
                            type="date" 
                        />
                    </div>

                    {/* Time Input */}
                    <div className="space-y-2">
                        <Label htmlFor="time">Time Input</Label>
                        <Input 
                            id="time"
                            type="time" 
                        />
                    </div>

                    {/* Datetime Local Input */}
                    <div className="space-y-2">
                        <Label htmlFor="datetime">Datetime Input</Label>
                        <Input 
                            id="datetime"
                            type="datetime-local" 
                        />
                    </div>

                    {/* Tel Input */}
                    <div className="space-y-2">
                        <Label htmlFor="tel">Tel Input</Label>
                        <Input 
                            id="tel"
                            type="tel" 
                            placeholder="+1 (555) 000-0000" 
                        />
                    </div>

                    {/* URL Input */}
                    <div className="space-y-2">
                        <Label htmlFor="url">URL Input</Label>
                        <Input 
                            id="url"
                            type="url" 
                            placeholder="https://ejemplo.com" 
                        />
                    </div>

                    {/* Search Input */}
                    <div className="space-y-2">
                        <Label htmlFor="search">Search Input</Label>
                        <Input 
                            id="search"
                            type="search" 
                            placeholder="Buscar..." 
                        />
                    </div>

                    {/* File Input */}
                    <div className="space-y-2">
                        <Label htmlFor="file">File Input</Label>
                        <Input 
                            id="file"
                            type="file" 
                        />
                    </div>

                    {/* Color Input */}
                    <div className="space-y-2">
                        <Label htmlFor="color">Color Input</Label>
                        <Input 
                            id="color"
                            type="color" 
                            defaultValue="#3b82f6"
                        />
                    </div>

                    {/* Disabled Input */}
                    <div className="space-y-2">
                        <Label htmlFor="disabled">Disabled Input</Label>
                        <Input 
                            id="disabled"
                            type="text" 
                            placeholder="Disabled" 
                            disabled 
                        />
                    </div>

                    {/* Invalid Input */}
                    <div className="space-y-2">
                        <Label htmlFor="invalid">Invalid Input</Label>
                        <Input 
                            id="invalid"
                            type="text" 
                            placeholder="Input con error" 
                            aria-invalid="true"
                        />
                    </div>
                </div>
            </section>

            {/* Badges Section */}
            <section className="space-y-6">
                <div>
                    <h2 className="text-3xl font-semibold mb-2">Badges</h2>
                    <p className="text-muted-foreground">
                        Todas las variantes de badges personalizados
                    </p>
                </div>

                <div className="space-y-4">
                    <div className="space-y-3">
                        <h3 className="text-xl font-medium">Default (Primary)</h3>
                        <div className="flex flex-wrap gap-3">
                            <Badge>Default Badge</Badge>
                            <Badge><CheckCircle /> Success</Badge>
                            <Badge>Active</Badge>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-xl font-medium">Secondary</h3>
                        <div className="flex flex-wrap gap-3">
                            <Badge variant="secondary">Secondary</Badge>
                            <Badge variant="secondary"><Info /> Info</Badge>
                            <Badge variant="secondary">Pending</Badge>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-xl font-medium">Destructive</h3>
                        <div className="flex flex-wrap gap-3">
                            <Badge variant="destructive">Destructive</Badge>
                            <Badge variant="destructive"><XCircle /> Error</Badge>
                            <Badge variant="destructive">Deleted</Badge>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-xl font-medium">Outline</h3>
                        <div className="flex flex-wrap gap-3">
                            <Badge variant="outline">Outline</Badge>
                            <Badge variant="outline"><AlertCircle /> Warning</Badge>
                            <Badge variant="outline">Draft</Badge>
                        </div>
                    </div>
                </div>
            </section>

            {/* Alerts Section */}
            <section className="space-y-6">
                <div>
                    <h2 className="text-3xl font-semibold mb-2">Alerts</h2>
                    <p className="text-muted-foreground">
                        Componentes de alerta con variantes personalizadas
                    </p>
                </div>

                <div className="space-y-4">
                    <div className="space-y-3">
                        <h3 className="text-xl font-medium">Default Alert</h3>
                        <Alert>
                            <Info />
                            <AlertTitle>Información</AlertTitle>
                            <AlertDescription>
                                Esta es una alerta por defecto con información importante para el usuario.
                            </AlertDescription>
                        </Alert>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-xl font-medium">Destructive Alert</h3>
                        <Alert variant="destructive">
                            <AlertCircle />
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>
                                Ha ocurrido un error. Por favor, verifica los datos e intenta nuevamente.
                            </AlertDescription>
                        </Alert>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-xl font-medium">Alert sin icono</h3>
                        <Alert>
                            <AlertTitle>Sin icono</AlertTitle>
                            <AlertDescription>
                                Esta alerta no tiene un icono, solo título y descripción.
                            </AlertDescription>
                        </Alert>
                    </div>
                </div>
            </section>

            {/* Combined Examples */}
            <section className="space-y-6">
                <div>
                    <h2 className="text-3xl font-semibold mb-2">Ejemplos Combinados</h2>
                    <p className="text-muted-foreground">
                        Ejemplos de componentes trabajando juntos
                    </p>
                </div>

                <div className="space-y-6">
                    {/* Form Example */}
                    <div className="border rounded-lg p-6 space-y-4">
                        <h3 className="text-xl font-medium mb-4">Ejemplo de Formulario</h3>
                        <div className="space-y-2">
                            <Label htmlFor="username">Usuario</Label>
                            <Input 
                                id="username"
                                type="text" 
                                placeholder="tu.usuario" 
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="user-email">Email</Label>
                            <Input 
                                id="user-email"
                                type="email" 
                                placeholder="tu@email.com" 
                            />
                        </div>
                        <div className="flex gap-3 pt-2">
                            <Button variant="save">
                                <Save />
                                Guardar
                            </Button>
                            <Button variant="outline">Cancelar</Button>
                        </div>
                    </div>

                    {/* Action Bar Example */}
                    <div className="border rounded-lg p-6 space-y-4">
                        <h3 className="text-xl font-medium mb-4">Barra de Acciones</h3>
                        <div className="flex flex-wrap gap-3">
                            <Button>
                                <Plus />
                                Crear Nuevo
                            </Button>
                            <Button variant="outline">
                                <Download />
                                Exportar
                            </Button>
                            <Button variant="outline">
                                <Upload />
                                Importar
                            </Button>
                            <Button variant="ghost">
                                <Search />
                                Buscar
                            </Button>
                            <Button variant="destructive">
                                <Trash2 />
                                Eliminar
                            </Button>
                        </div>
                    </div>

                    {/* Status Example */}
                    <div className="border rounded-lg p-6 space-y-4">
                        <h3 className="text-xl font-medium mb-4">Estados y Badges</h3>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-medium min-w-24">Completado:</span>
                                <Badge><CheckCircle /> Aprobado</Badge>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-medium min-w-24">Pendiente:</span>
                                <Badge variant="secondary"><Info /> En Revisión</Badge>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-medium min-w-24">Rechazado:</span>
                                <Badge variant="destructive"><XCircle /> Error</Badge>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-medium min-w-24">Borrador:</span>
                                <Badge variant="outline"><AlertCircle /> Draft</Badge>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Assets;