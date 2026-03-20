import { auth } from "@/auth";
import type { BackendUser, BackendUserRole, RolActivo } from "@/types/next-auth";

interface ExtendedSessionUser {
  id_user?: string;
  id_usuario?: string;
  user_data?: BackendUser;
  roles?: BackendUserRole[];
  rol_activo?: RolActivo;
  id_rol?: string;
  rol_name?: string;
  permissions?: string[];
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

interface ExtendedSession {
  user?: ExtendedSessionUser;
  access_token?: string;
  refresh_token?: string;
  error?: string;
}

export const currentUser = async (): Promise<ExtendedSessionUser | null> => {
  try {
    const session = (await auth()) as ExtendedSession | null;
    return session?.user || null;
  } catch (error) {
    console.error("Error getting current user:", error);
    return null;
  }
};

export const currentToken = async (): Promise<string | null> => {
  try {
    const session = (await auth()) as ExtendedSession | null;
    return session?.access_token || null;
  } catch (error) {
    console.error("Error getting current token:", error);
    return null;
  }
};

export const getUserData = async (): Promise<BackendUser | null> => {
  try {
    const session = (await auth()) as ExtendedSession | null;
    return session?.user?.user_data || null;
  } catch (error) {
    console.error("Error getting user data:", error);
    return null;
  }
};

export const getUserRoles = async (): Promise<BackendUserRole[]> => {
  try {
    const session = (await auth()) as ExtendedSession | null;
    return session?.user?.roles || [];
  } catch (error) {
    console.error("Error getting user roles:", error);
    return [];
  }
};

export const getUserPermissions = async (): Promise<string[]> => {
  try {
    const session = (await auth()) as ExtendedSession | null;
    
    // Priorizar los permisos de la sesión (que vienen del login/refresh)
    if (session?.user?.permissions && session.user.permissions.length > 0) {
      return session.user.permissions;
    }

    // Si no hay permisos en la sesión, devolver array vacío
    return [];
  } catch (error) {
    console.error("Error getting user permissions:", error);
    return [];
  }
};

// NUEVA FUNCIÓN: Verificar si es Super Admin
export const isSuperAdmin = async (): Promise<boolean> => {
  try {
    const roles = await getUserRoles();

    // Verificar por nombre o código del rol de Super Admin
    const isSuperAdmin = roles.some(
      (role) =>
        role?.roles?.nombre === "Super Administrador" ||
        role?.roles?.codigo === "SUPER_ADMIN"
    );

    console.log("Is superadmin?", isSuperAdmin);
    return isSuperAdmin;
  } catch (error) {
    console.error("Error checking superadmin:", error);
    return false;
  }
};

// FUNCIÓN MODIFICADA: Verificar permisos incluyendo Super Admin
export const hasPermission = async (permission: string): Promise<boolean> => {
  try {
    // Si es superadmin, tiene TODOS los permisos
    if (await isSuperAdmin()) {
      console.log("Superadmin access granted for permission:", permission);
      return true;
    }

    const permissions = await getUserPermissions();
    console.log("🚀 ~ hasPermission ~ permissions:", permissions);
    const hasPerm = permissions.includes(permission);
    console.log("Regular user permission check:", {
      permission,
      hasPerm,
      permissions,
    });

    return hasPerm;
  } catch (error) {
    console.error("Error checking permission:", error);
    return false;
  }
};
