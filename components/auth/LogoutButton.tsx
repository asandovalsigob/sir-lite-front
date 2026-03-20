"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { logout } from '@/actions/logout';

export function LogoutButton() {
    const [isLoading, setIsLoading] = useState(false);

    const handleLogout = async () => {
        setIsLoading(true);
        await logout();
        setIsLoading(false);
    };

    return (
        <Button
            onClick={handleLogout}
            disabled={isLoading}
            variant="outline"
            className="bg-red-600 text-white hover:bg-red-700 px-6 py-2"
        >
            {isLoading ? "Cerrando sesión..." : "Cerrar Sesión"}
        </Button>
    );
}