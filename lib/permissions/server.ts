import { currentUser } from "@/lib/auth";
import { currentToken } from "@/lib/auth";
import { obtenerRolesPermisos } from "@/actions/cambioRoles/cambioRolesActions";

export async function hasModulePermission(codigoPermiso: string): Promise<boolean> {
  try {
    if (!codigoPermiso?.trim()) return false;

    const usuario = await currentUser();
    if (!usuario?.id_user && !usuario?.id_usuario) return false;

    const token = await currentToken();
    if (!token) return false;

    // Obtener roles y permisos del servicio
    const userId = Number(usuario.id_user || usuario.id_usuario || 0);
    const rolesPermisosData = await obtenerRolesPermisos(
      userId,
      token
    );

    if (!rolesPermisosData?.roles) return false;

    // Super Admin tiene acceso a todo
    // if (rolesPermisosData.roles.some((r) => r?.roles?.codigo === "SUPER_ADMIN" || r?.roles?.nombre === "Super Administrador")) {
    //   return true;
    // }

    // Extraer códigos de permisos disponibles
    const codigosDisponibles = new Set<string>();
    rolesPermisosData.roles.forEach((userRole) => {
      const role = userRole.roles;
      role?.permisos?.forEach((permiso) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const p = permiso as any;
        if (p.activo !== false && p.permitido !== false) {
          const codigo = p.modulo_acciones?.codigo || p.moduloAccion?.codigo;
          if (codigo) codigosDisponibles.add(codigo);
        }
      });
    });

    // console.log("🚀 ~ hasModulePermission ~ codigosDisponibles:", codigosDisponibles)
    return codigosDisponibles.has(codigoPermiso);
  } catch (error) {
    console.error("Error verificando permiso:", error);
    return false;
  }
}
