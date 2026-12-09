import { NextResponse } from "next/server";
import { demasiadas, errorInterno, json } from "@/lib/server/respuestas";
import { visitaSchema } from "@/lib/server/esquemas";
import { excedeLimite } from "@/lib/server/limite";
import { navegadorCorto, TuristaRepository } from "@/lib/server/TuristaRepository";

const SIETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000;
const TOLERANCIA_RELOJ_MS = 60 * 1000;

/**
 * POST /api/visitas  body: VisitaPendiente (ver src/types/turista.ts)  →  204
 * Solo recibe las visitas que el teléfono leyó desde su copia local (modoOffline = true);
 * Workbox las reenvía solas (Background Sync) cuando vuelve la señal.
 */
export async function POST(request: Request) {
  try {
    if (excedeLimite(request)) return demasiadas();

    let cuerpo: unknown;
    try {
      cuerpo = await request.json();
    } catch {
      return json(400, { error: "JSON no válido" });
    }
    const datos = visitaSchema.safeParse(cuerpo);
    if (!datos.success) return json(400, { error: "Visita no válida" });
    const v = datos.data;

    // fechaHora: solo si es reciente (máx. 7 días) y no futura
    const fecha = new Date(v.fechaHora);
    const diferencia = Date.now() - fecha.getTime();
    if (diferencia < -TOLERANCIA_RELOJ_MS || diferencia > SIETE_DIAS_MS) {
      return json(400, { error: "Fecha de visita fuera de rango" });
    }

    const repo = new TuristaRepository();
    const hitoUuid = await repo.uuidPorCodigo(v.hitoId);
    if (!hitoUuid) return json(404, { error: "Código no reconocido" });

    await repo.registrarVisita({
      hitoUuid,
      idioma: v.idioma,
      modoOffline: v.modoOffline,
      fechaHora: fecha,
      navegador: navegadorCorto(request.headers.get("user-agent")),
    });
    return new NextResponse(null, { status: 204 });
  } catch (e) {
    return errorInterno(e);
  }
}
