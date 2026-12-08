import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { COOKIE_SESION, opcionesCookie } from "@/lib/auth";
import { errorInterno, json, leerJson, origenValido } from "@/lib/api";
import { erroresDeZod, loginSchema } from "@/lib/schemas";
import { AuthService } from "@/services/AuthService";

export async function POST(req: NextRequest) {
  try {
    if (!origenValido(req)) return json(403, { error: "Origen no permitido" });
    const datos = loginSchema.safeParse(await leerJson(req));
    if (!datos.success) return json(400, { error: "Datos inválidos", campos: erroresDeZod(datos.error) });

    const r = await new AuthService().iniciarSesion(datos.data.correo, datos.data.contrasena);
    if (!r.ok) return json(r.status, { error: r.error });

    const res = NextResponse.json({ rol: r.rol, destino: r.destino });
    res.cookies.set(COOKIE_SESION, r.token, opcionesCookie);
    return res;
  } catch (e) {
    return errorInterno(e);
  }
}
