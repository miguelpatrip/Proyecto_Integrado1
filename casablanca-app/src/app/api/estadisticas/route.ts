import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { errorInterno, exigirRol, json } from "@/lib/api";
import { EstadisticaRepository } from "@/repositories/EstadisticaRepository";

export const dynamic = "force-dynamic";

/** GET /api/estadisticas?mes=2026-11&pais=Chile — Solo ADMINISTRADOR. Datos agregados (k ≥ 5). */
export async function GET(req: NextRequest) {
  try {
    const sesion = await exigirRol(req, "ADMINISTRADOR");
    if (sesion instanceof NextResponse) return sesion;
    const mes = req.nextUrl.searchParams.get("mes") ?? undefined;
    const pais = req.nextUrl.searchParams.get("pais") ?? undefined;
    if (mes && !/^\d{4}-\d{2}$/.test(mes)) return json(400, { error: "Mes no válido (formato AAAA-MM)" });
    const repo = new EstadisticaRepository();
    const [perfil, visitas] = await Promise.all([repo.perfilVisitantes({ mes, pais }), repo.visitasPorHito({ mes })]);
    return json(200, { perfil, visitas });
  } catch (e) {
    return errorInterno(e);
  }
}
