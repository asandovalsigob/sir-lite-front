"use server";

import { hasModulePermission } from "./server";

export async function verificarPermiso(codigoPermiso: string): Promise<boolean> {
  return await hasModulePermission(codigoPermiso);
}
