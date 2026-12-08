import { NextResponse } from "next/server";

/**
 * GET /api/hitos/[id]?lang=es|en  →  FichaHito  (ver src/types/turista.ts)
 *   404 si el hito no existe o está inactivo (el frontend muestra «Código no reconocido»).
 * TODO(backend): validar el id con zod, buscar el hito y registrar la visita en paralelo (sin IP),
 *                calcular siguienteHitoId y ruta.totalHitos, y aplicar límite de peticiones por minuto.
 */
export async function GET(_request: Request, _contexto: { params: { id: string } }) {
  return NextResponse.json({ error: "Pendiente de implementar (backend)" }, { status: 501 });
}
