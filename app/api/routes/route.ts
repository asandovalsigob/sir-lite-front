import { NextResponse } from 'next/server';
import { getProtectedRoutes } from '@/lib/routes';

export async function GET() {
  try {
    const routes = getProtectedRoutes();
    return NextResponse.json(routes);
  } catch {
    return NextResponse.json(
      { error: 'Error al obtener las rutas' },
      { status: 500 }
    );
  }
}