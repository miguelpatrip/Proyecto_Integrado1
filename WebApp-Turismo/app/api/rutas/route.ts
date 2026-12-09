import { NextResponse } from "next/server";

/**
 * GET /api/rutas  →  RutaResumen[]   (ver src/types/turista.ts)
 * TODO(backend): leer rutas_turisticas ACTIVAS con sus puntos_interes ACTIVOS (ids en orden) y la insignia/premio.
 */
export async function GET() {
  return NextResponse.json({ error: "Pendiente de implementar (backend)" }, { status: 501 });
}
