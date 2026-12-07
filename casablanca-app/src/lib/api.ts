import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESION, verificarToken, type Rol, type Sesion } from "./auth";

/** Respuesta JSON con el código HTTP indicado. */
export const json = (status: number, cuerpo: unknown) => NextResponse.json(cuerpo, { status });

/**
 * Defensa en profundidad: aunque el middleware ya revisa la sesión, cada
 * endpoint protegido vuelve a verificar el JWT y el rol. Si alguien lograra
 * saltarse el middleware, la API igual responde 401/403.
 */
export async function exigirRol(req: NextRequest, rol: Rol): Promise<Sesion | NextResponse> {
  const sesion = await verificarToken(req.cookies.get(COOKIE_SESION)?.value);
  if (!sesion) return json(401, { error: "Debes iniciar sesión" });
  if (sesion.rol !== rol) return json(403, { error: "No tienes permiso para esta acción" });
  return sesion;
}

/**
 * Protección extra contra CSRF: las peticiones que modifican datos deben
 * venir desde nuestro propio sitio (mismo Origin que el Host).
 */
export function origenValido(req: NextRequest): boolean {
  const origen = req.headers.get("origin");
  if (!origen) return true; // herramientas como Postman no envían Origin; la cookie SameSite=Strict sigue protegiendo
  try {
    return new URL(origen).host === req.headers.get("host");
  } catch {
    return false;
  }
}

/** Lee el cuerpo JSON sin reventar si viene mal formado. */
export async function leerJson(req: NextRequest): Promise<unknown | null> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

/** Registra el error en el servidor y responde un mensaje genérico (sin detalles internos). */
export function errorInterno(e: unknown) {
  console.error("[API]", e);
  return json(500, { error: "Ocurrió un error interno. Intenta nuevamente." });
}
