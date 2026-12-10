import { errorInterno, json } from "@/lib/server/respuestas";
import { lugarSchema } from "@/lib/server/esquemas";
import { TuristaRepository } from "@/lib/server/TuristaRepository";

export const dynamic = "force-dynamic";

/**
 * GET /api/hitos  →  Lugar[]   (ver src/types/turista.ts)
 * Hitos ACTIVOS de rutas ACTIVAS, con nombre y categoría de su ruta y horario del día.
 */
export async function GET() {
  try {
    const lugares = await new TuristaRepository().listarLugares();
    return json(200, lugarSchema.array().parse(lugares), "public, s-maxage=60, stale-while-revalidate=300");
  } catch (e) {
    return errorInterno(e);
  }
}
