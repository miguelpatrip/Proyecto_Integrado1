import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { errorInterno, exigirRol, json, leerJson, origenValido } from "@/lib/api";
import { HitoRepository } from "@/repositories/HitoRepository";
import { AuditoriaRepository } from "@/repositories/AuditoriaRepository";

const cuerpo = z.object({ estado: z.enum(["ACTIVO", "INACTIVO"]) }).strict();

/** PATCH /api/admin/hitos/:id { estado } — Baja lógica o reactivación. Nunca se borra la fila. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!origenValido(req)) return json(403, { error: "Origen no permitido" });
    const sesion = await exigirRol(req, "ADMINISTRADOR");
    if (sesion instanceof NextResponse) return sesion;
    const { id } = await params;
    if (!z.uuid().safeParse(id).success) return json(400, { error: "Id no válido" });

    const datos = cuerpo.safeParse(await leerJson(req));
    if (!datos.success) return json(400, { error: "Estado no válido" });

    const repo = new HitoRepository();
    const hito = datos.data.estado === "INACTIVO" ? await repo.darDeBaja(id) : await repo.reactivar(id);
    if (!hito) return json(404, { error: "Hito no encontrado" });

    await new AuditoriaRepository().registrar(
      sesion.sub,
      datos.data.estado === "INACTIVO" ? "DAR_DE_BAJA" : "ACTUALIZAR",
      "puntos_interes",
      hito.id,
      { estado: hito.estado },
    );
    return json(200, { hito });
  } catch (e) {
    return errorInterno(e);
  }
}
