# Sistema de Permisos

## 📂 Archivos

### `server.ts` - **SERVIDOR**
```typescript
export async function hasModulePermission(codigoPermiso: string): Promise<boolean>
```
✅ Usa en: Server Components, Server Actions, Rutas API

**Ejemplo:**
```typescript
import { hasModulePermission } from "@/lib/permissions/server";

async function MiPagina() {
  const tieneAcceso = await hasModulePermission("ADMINISTRACION.HORARIOS.READ");
  if (!tieneAcceso) return <NoAutorizado />;
  return <Contenido />;
}
```

---

### `client.ts` - **CLIENTE → SERVIDOR**
```typescript
export async function verificarPermiso(codigoPermiso: string): Promise<boolean>
```
✅ Usa en: Client Components

**Ejemplo:**
```typescript
"use client";
import { verificarPermiso } from "@/lib/permissions/client";

export function MiComponente() {
  const [tieneAcceso, setTieneAcceso] = useState(false);
  
  useEffect(() => {
    verificarPermiso("ADMINISTRACION.HORARIOS.UPDATE").then(setTieneAcceso);
  }, []);
  
  if (!tieneAcceso) return null;
  return <button>Actualizar</button>;
}
```

---

## 🎯 Resumen

| Archivo | Función | Dónde Usarla |
|---------|---------|-------------|
| `server.ts` | `hasModulePermission()` | Server Components, Server Actions |
| `client.ts` | `verificarPermiso()` | Client Components |
