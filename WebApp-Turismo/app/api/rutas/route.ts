import { errorInterno, json } from "@/lib/server/respuestas";
import { rutaResumenSchema } from "@/lib/server/esquemas";
import { TuristaRepository } from "@/lib/server/TuristaRepository";

export const dynamic = "force-dynamic";

/**
 * GET /api/rutas  →  RutaResumen[]   (ver src/types/turista.ts)
 * Rutas ACTIVAS con los IDs de sus hitos ACTIVOS en orden y su premio (tabla insignias).
 */
export async function GET() {
  try {
    const rutas = await new TuristaRepository().listarRutas();
    return json(200, rutaResumenSchema.array().parse(rutas), "public, s-maxage=60, stale-while-revalidate=300");
  } catch (e) {
    return errorInterno(e);
  }
}
