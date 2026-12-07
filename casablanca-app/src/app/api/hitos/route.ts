import { errorInterno, json } from "@/lib/api";
import { RutaRepository } from "@/repositories/RutaRepository";

export const dynamic = "force-dynamic";

/** GET /api/hitos — Público. Rutas activas con sus hitos e insignias (para el álbum y el mapa). */
export async function GET() {
  try {
    const rutas = await new RutaRepository().listarActivas();
    return json(200, { rutas });
  } catch (e) {
    return errorInterno(e);
  }
}
