import type { NextRequest } from "next/server";
import { errorInterno, json, leerJson, origenValido } from "@/lib/api";
import { erroresDeZod, visitaSchema } from "@/lib/schemas";
import { HitoRepository } from "@/repositories/HitoRepository";
import { VisitaRepository } from "@/repositories/VisitaRepository";

const SIETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * POST /api/visitas — Público (el turista no tiene cuenta).
 * Registra que alguien abrió un hito. No guarda IP ni datos personales.
 * Si la visita ocurrió sin señal, llega después con modo_offline=true y su fecha real.
 */
export async function POST(req: NextRequest) {
  try {
    if (!origenValido(req)) return json(403, { error: "Origen no permitido" });
    const datos = visitaSchema.safeParse(await leerJson(req));
    if (!datos.success) return json(400, { error: "Datos inválidos", campos: erroresDeZod(datos.error) });
    const v = datos.data;

    const hito = await new HitoRepository().buscarActivoPorCodigo(v.codigo_qr);
    if (!hito) return json(404, { error: "Hito no encontrado o inactivo" });

    let fecha = new Date();
    if (v.fecha_hora) {
      const f = new Date(v.fecha_hora);
      const diff = Date.now() - f.getTime();
      if (diff < -60_000 || diff > SIETE_DIAS_MS) return json(400, { error: "Fecha de visita fuera de rango" });
      fecha = f;
    }

    const id = await new VisitaRepository().crear({
      hito_id: hito.id,
      idioma: v.idioma,
      modo_offline: v.modo_offline,
      fecha_hora: fecha.toISOString(),
      navegador: v.navegador,
      sincronizado_en: v.modo_offline ? new Date().toISOString() : null,
    });
    return json(201, { id });
  } catch (e) {
    return errorInterno(e);
  }
}
