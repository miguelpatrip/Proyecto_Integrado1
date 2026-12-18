import { demasiadas, errorInterno, json } from "@/lib/server/respuestas";
import { fichaHitoSchema, idHitoSchema, idiomaSchema } from "@/lib/server/esquemas";
import { excedeLimite } from "@/lib/server/limite";
import { navegadorCorto, TuristaRepository } from "@/lib/server/TuristaRepository";

export const dynamic = "force-dynamic";

/**
 * GET /api/hitos/[id]?lang=es|en  →  FichaHito  (ver src/types/turista.ts)
 *   404 si el hito no existe o está inactivo (el frontend muestra «Código no reconocido»).
 *   Registra la visita en paralelo (sin IP) y limita las peticiones por minuto.
 */
export async function GET(request: Request, contexto: { params: { id: string } }) {
  try {
    if (excedeLimite(request)) return demasiadas();

    const id = idHitoSchema.safeParse(contexto.params.id);
    if (!id.success) return json(404, { error: "Código no reconocido" });
    const idioma = idiomaSchema.catch("es").parse(new URL(request.url).searchParams.get("lang"));

    const repo = new TuristaRepository();
    const encontrado = await repo.obtenerFicha(id.data, idioma);
    if (!encontrado) return json(404, { error: "Código no reconocido" });

    // La visita se registra en paralelo: si falla, el turista igual ve su ficha.
    repo
      .registrarVisita({
        hitoUuid: encontrado.uuid,
        idioma,
        modoOffline: false,
        fechaHora: new Date(),
        navegador: navegadorCorto(request.headers.get("user-agent")),
      })
      .catch((e) => console.error("[API turista] no se pudo registrar la visita", e));

    return json(200, fichaHitoSchema.parse(encontrado.ficha), "no-store");
  } catch (e) {
    return errorInterno(e);
  }
}
