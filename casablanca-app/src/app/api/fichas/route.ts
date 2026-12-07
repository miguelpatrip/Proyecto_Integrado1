import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { errorInterno, exigirRol, json, leerJson, origenValido } from "@/lib/api";
import { erroresDeZod, fichaSchema } from "@/lib/schemas";
import { FichaRepository } from "@/repositories/FichaRepository";
import { AuditoriaRepository } from "@/repositories/AuditoriaRepository";

/**
 * POST /api/fichas — Solo PRESTADOR.
 * El establecimiento NO viene en el formulario: se toma del JWT verificado,
 * así un prestador no puede registrar fichas a nombre de otro.
 */
export async function POST(req: NextRequest) {
  try {
    if (!origenValido(req)) return json(403, { error: "Origen no permitido" });
    const sesion = await exigirRol(req, "PRESTADOR");
    if (sesion instanceof NextResponse) return sesion;
    if (!sesion.est) return json(403, { error: "Tu usuario no tiene un establecimiento asociado" });

    const datos = fichaSchema.safeParse(await leerJson(req));
    if (!datos.success) return json(400, { error: "Revisa el formulario", campos: erroresDeZod(datos.error) });

    const repo = new FichaRepository();
    const id = await repo.crear(datos.data, sesion.est);
    await new AuditoriaRepository().registrar(sesion.sub, "CREAR", "fichas_demograficas", id, null);
    const hoy = await repo.contarHoyPorEstablecimiento(sesion.est);
    return json(201, { id, registradasHoy: hoy });
  } catch (e) {
    return errorInterno(e);
  }
}
