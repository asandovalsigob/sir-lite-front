"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

interface InfraccionContextType {
    idInfraccion: string | null;
    isDirty: boolean;
    isSaving: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    lastSavedData: Record<string, any> | null;
    
    // Acciones
    setIdInfraccion: (id: string | null) => void;
    setIsDirty: (dirty: boolean) => void;
    setIsSaving: (saving: boolean) => void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setLastSavedData: (data: Record<string, any> | null) => void;
    resetInfraccion: () => void;
}

const InfraccionContext = createContext<InfraccionContextType | undefined>(undefined);

export function InfraccionProvider({ children }: { children: React.ReactNode }) {
    const [idInfraccion, setIdInfraccion] = useState<string | null>(null);
    const [isDirty, setIsDirty] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [lastSavedData, setLastSavedData] = useState<Record<string, any> | null>(null);

    const resetInfraccion = useCallback(() => {
        setIdInfraccion(null);
        setIsDirty(false);
        setIsSaving(false);
        setLastSavedData(null);
    }, []);

    const value: InfraccionContextType = {
        idInfraccion,
        isDirty,
        isSaving,
        lastSavedData,
        setIdInfraccion,
        setIsDirty,
        setIsSaving,
        setLastSavedData,
        resetInfraccion,
    };

    return (
        <InfraccionContext.Provider value={value}>
            {children}
        </InfraccionContext.Provider>
    );
}

export function useInfraccionState() {
    const context = useContext(InfraccionContext);
    if (!context) {
        throw new Error("useInfraccionState debe usarse dentro de InfraccionProvider");
    }
    return context;
}
