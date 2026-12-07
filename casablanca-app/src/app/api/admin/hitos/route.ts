import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { errorInterno, exigirRol, json, leerJson, origenValido } from "@/lib/api";
import { erroresDeZod, hitoSchema } from "@/lib/schemas";
import { HitoRepository } from "@/repositories/HitoRepository";
import { AuditoriaRepository } from "@/repositories/AuditoriaRepository";

/** POST /api/admin/hitos — Solo ADMINISTRADOR. Crea un hito y le asigna un código QR único. */
export async function POST(req: NextRequest) {
  try {
    if (!origenValido(req)) return json(403, { error: "Origen no permitido" });
    const sesion = await exigirRol(req, "ADMINISTRADOR");
    if (sesion instanceof NextResponse) return sesion;

    const datos = hitoSchema.safeParse(await leerJson(req));
    if (!datos.success) return json(400, { error: "Revisa el formulario", campos: erroresDeZod(datos.error) });

    const hito = await new HitoRepository().crear(datos.data);
    await new AuditoriaRepository().registrar(sesion.sub, "CREAR", "puntos_interes", hito.id, { codigo_qr: hito.codigo_qr });
    return json(201, { hito });
  } catch (e) {
    return errorInterno(e);
  }
}
