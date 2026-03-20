"use client";

import { BeatLoader } from "react-spinners";
import { cn } from "@/lib/utils";

// Variantes de loader disponibles
type LoaderVariant =
    | "modal"         // Para modales - centrado en contenedor fijo
    | "page"          // Para páginas completas - overlay full screen
    | "inline"        // Para componentes inline - sin fondo
    | "button"        // Para botones - tamaño pequeño
    | "table"         // Para tablas - centrado en área de contenido
    | "card";         // Para cards - centrado en card

// Tamaños disponibles
type LoaderSize = "sm" | "md" | "lg";

interface LoaderProps {
    variant?: LoaderVariant;
    size?: LoaderSize;
    text?: string;
    className?: string;
}

// Configuración de tamaños para BeatLoader
const sizeConfig = {
    sm: 6,
    md: 8,
    lg: 12
} as const;

// Configuración de estilos por variante
const variantStyles = {
    modal: "w-full h-[300px] flex flex-col justify-center items-center gap-4",
    page: "w-full flex flex-col justify-center items-center min-h-screen",
    inline: "flex flex-col items-center justify-center gap-2 py-4",
    button: "flex items-center justify-center gap-2",
    table: "flex flex-col items-center justify-center gap-4 py-12",
    card: "flex flex-col items-center justify-center gap-4 p-8"
} as const;

export const Loader = ({
    variant = "inline",
    size = "md",
    text,
    className
}: LoaderProps) => {
    const baseStyles = variantStyles[variant];
    const loaderSize = sizeConfig[size];

    return (
        <div className={cn(baseStyles, className)}>
            <BeatLoader
                size={loaderSize}
                color="#9ca3af"
                loading={true}
            />
            {text && (
                <span className={cn(
                    "text-muted-foreground animate-pulse",
                    size === "sm" ? "text-xs" : size === "lg" ? "text-base" : "text-sm"
                )}>
                    {text}
                </span>
            )}
        </div>
    );
};

// Componentes especializados pre-configurados para casos comunes
export const ModalLoader = ({ text, className }: { text?: string; className?: string }) => (
    <Loader variant="modal" text={text} className={className} />
);

export const PageLoader = ({ text, className }: { text?: string; className?: string }) => (
    <Loader variant="page" text={text} className={className} />
);

export const InlineLoader = ({ text, size = "md", className }: { text?: string; size?: LoaderSize; className?: string }) => (
    <Loader variant="inline" size={size} text={text} className={className} />
);

export const ButtonLoader = ({ size = "sm", className }: { size?: LoaderSize; className?: string }) => (
    <Loader variant="button" size={size} className={className} />
);

export const TableLoader = ({ text, className }: { text?: string; className?: string }) => (
    <Loader variant="table" text={text} className={className} />
);

export const CardLoader = ({ text, className }: { text?: string; className?: string }) => (
    <Loader variant="card" text={text} className={className} />
);

// Hook para estados de loading con mensaje personalizable
export const useLoadingText = (isLoading: boolean, messages: { [key: string]: string } = {}) => {
    const defaultMessages = {
        loading: "Cargando...",
        saving: "Guardando...",
        deleting: "Eliminando...",
        processing: "Procesando...",
        uploading: "Subiendo archivo...",
        downloading: "Descargando...",
        sending: "Enviando...",
        ...messages
    };

    return {
        isLoading,
        getText: (action: keyof typeof defaultMessages = 'loading') =>
            defaultMessages[action] || defaultMessages.loading
    };
};