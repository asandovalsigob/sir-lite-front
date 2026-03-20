'use client';

import { useSession } from 'next-auth/react';

export const usePermissions = () => {
  const { data: session } = useSession();

  const can = (permission: string): boolean => {
    if (!session?.user?.permissions) return false;
    return session.user.permissions.includes(permission);
  };

  const canAccessModule = (module: string): boolean => {
    if (!session?.user?.permissions) return false;
    return session.user.permissions.some((permission: string) => 
      permission.startsWith(`${module}.`)
    );
  };

  return {
    can,
    canAccessModule,
    permissions: session?.user?.permissions || [],
    currentRole: session?.user?.rol_activo?.nombre,
  };
};