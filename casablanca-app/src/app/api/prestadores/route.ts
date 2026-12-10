import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { errorInterno, exigirRol, json, leerJson, origenValido } from "@/lib/api";
import { erroresDeZod, prestadorSchema } from "@/lib/schemas";
import { EstablecimientoRepository } from "@/repositories/EstablecimientoRepository";
import { AuditoriaRepository } from "@/repositories/AuditoriaRepository";

/** POST /api/prestadores — Solo ADMINISTRADOR. Crea un establecimiento (RUT módulo 11) y su usuario prestador. */
export async function POST(req: NextRequest) {
  try {
    if (!origenValido(req)) return json(403, { error: "Origen no permitido" });
    const sesion = await exigirRol(req, "ADMINISTRADOR");
    if (sesion instanceof NextResponse) return sesion;

    const datos = prestadorSchema.safeParse(await leerJson(req));
    if (!datos.success) return json(400, { error: "Revisa el formulario", campos: erroresDeZod(datos.error) });

    const hash = await bcrypt.hash(datos.data.contrasena, 12);
    try {
      const r = await new EstablecimientoRepository().crearConPrestador(datos.data, hash);
      await new AuditoriaRepository().registrar(sesion.sub, "CREAR", "establecimientos", r.establecimientoId, {
        rut: datos.data.rut,
        usuario: datos.data.correo,
      });
      return json(201, r);
    } catch (e) {
      if ((e as { code?: string }).code === "23505") return json(409, { error: "Ya existe un establecimiento con ese RUT o un usuario con ese correo" });
      throw e;
    }
  } catch (e) {
    return errorInterno(e);
  }
}
