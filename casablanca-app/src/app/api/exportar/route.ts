import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { errorInterno, exigirRol, json } from "@/lib/api";
import { EstadisticaRepository } from "@/repositories/EstadisticaRepository";
import { AuditoriaRepository } from "@/repositories/AuditoriaRepository";
import { ExportadorFactory } from "@/services/Exportadores";

export const dynamic = "force-dynamic";

/** GET /api/exportar?formato=csv&mes=2026-11&pais=Chile — Solo ADMINISTRADOR. Queda registrado en auditoría (JSONB). */
export async function GET(req: NextRequest) {
  try {
    const sesion = await exigirRol(req, "ADMINISTRADOR");
    if (sesion instanceof NextResponse) return sesion;

    const p = req.nextUrl.searchParams;
    const formato = p.get("formato") ?? "csv";
    const mes = p.get("mes") || undefined;
    const pais = p.get("pais") || undefined;
    if (mes && !/^\d{4}-\d{2}$/.test(mes)) return json(400, { error: "Mes no válido (formato AAAA-MM)" });

    const exportador = ExportadorFactory.crear(formato);
    if (!exportador) return json(400, { error: "Formato no soportado (usa csv o json)" });

    const filas = await new EstadisticaRepository().perfilVisitantes({ mes, pais });
    await new AuditoriaRepository().registrar(sesion.sub, "EXPORTAR", "v_perfil_visitantes", null, {
      formato,
      filtros: { mes: mes ?? null, pais: pais ?? null },
      filas: filas.length,
    });

    const nombre = `perfil_visitantes_${mes ?? "todos"}.${exportador.extension}`;
    return new NextResponse(exportador.generar(filas), {
      headers: {
        "Content-Type": exportador.tipoContenido,
        "Content-Disposition": `attachment; filename="${nombre}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    return errorInterno(e);
  }
}
