import { NextResponse } from "next/server";

/**
 * POST /api/visitas  body: VisitaPendiente (ver src/types/turista.ts)  →  204
 * Solo recibe las visitas que el teléfono leyó desde su copia local (modoOffline = true);
 * Workbox las reenvía solas (Background Sync) cuando vuelve la señal.
 * TODO(backend): validar con zod, aceptar fechaHora solo si es reciente y no futura, insertar en visitas_turista.
 */
export async function POST() {
  return NextResponse.json({ error: "Pendiente de implementar (backend)" }, { status: 501 });
}
