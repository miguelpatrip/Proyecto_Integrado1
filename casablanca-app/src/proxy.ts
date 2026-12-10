import { NextResponse, type NextRequest } from "next/server";
import {
  COOKIE_SESION, RENOVAR_ANTES_SEG, firmarToken, inicioPorRol, opcionesCookie, verificarToken, type Rol,
} from "@/lib/auth";

/**
 * AuthMiddleware (en Next.js 16 se llama "proxy"): se ejecuta ANTES de cada página o API protegida.
 * 1) Revisa que exista un JWT válido en la cookie.
 * 2) Revisa que el rol tenga permiso para esa ruta (RBAC).
 * 3) Si al token le quedan menos de 5 minutos, entrega uno nuevo (renovación automática).
 */
const REGLAS: { prefijo: string; rol: Rol }[] = [
  { prefijo: "/admin", rol: "ADMINISTRADOR" },
  { prefijo: "/api/admin", rol: "ADMINISTRADOR" },
  { prefijo: "/api/estadisticas", rol: "ADMINISTRADOR" },
  { prefijo: "/api/exportar", rol: "ADMINISTRADOR" },
  { prefijo: "/api/prestadores", rol: "ADMINISTRADOR" },
  { prefijo: "/prestador", rol: "PRESTADOR" },
  { prefijo: "/api/fichas", rol: "PRESTADOR" },
];

export async function proxy(req: NextRequest) {
  const ruta = req.nextUrl.pathname;
  const regla = REGLAS.find((r) => ruta === r.prefijo || ruta.startsWith(r.prefijo + "/"));
  if (!regla) return NextResponse.next();

  const esApi = ruta.startsWith("/api/");
  const sesion = await verificarToken(req.cookies.get(COOKIE_SESION)?.value);

  if (!sesion) {
    if (esApi) return NextResponse.json({ error: "Debes iniciar sesión" }, { status: 401 });
    const login = new URL("/login", req.url);
    login.searchParams.set("siguiente", ruta);
    const res = NextResponse.redirect(login);
    res.cookies.delete(COOKIE_SESION);
    return res;
  }

  if (sesion.rol !== regla.rol) {
    if (esApi) return NextResponse.json({ error: "No tienes permiso para esta acción" }, { status: 403 });
    return NextResponse.redirect(new URL(inicioPorRol(sesion.rol), req.url));
  }

  const res = NextResponse.next();
  const quedan = (sesion.exp ?? 0) - Math.floor(Date.now() / 1000);
  if (quedan < RENOVAR_ANTES_SEG) {
    const nuevo = await firmarToken({ sub: sesion.sub, rol: sesion.rol, est: sesion.est, nombre: sesion.nombre, inicio: sesion.inicio });
    res.cookies.set(COOKIE_SESION, nuevo, opcionesCookie);
  }
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export const config = {
  matcher: ["/admin/:path*", "/prestador/:path*", "/api/admin/:path*", "/api/estadisticas/:path*", "/api/exportar/:path*", "/api/prestadores/:path*", "/api/fichas/:path*"],
};
