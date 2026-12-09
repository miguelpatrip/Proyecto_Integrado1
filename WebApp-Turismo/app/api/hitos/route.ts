import { NextResponse } from "next/server";

/**
 * GET /api/hitos  →  Lugar[]   (ver src/types/turista.ts)
 * TODO(backend): puntos_interes ACTIVOS de rutas ACTIVAS, con nombre/categoría de su ruta y horario del día.
 */
export async function GET() {
  return NextResponse.json({ error: "Pendiente de implementar (backend)" }, { status: 501 });
}
