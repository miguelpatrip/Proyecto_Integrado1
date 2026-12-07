import { SignJWT, jwtVerify } from "jose";

/**
 * Manejo de sesiones con JWT (HS256).
 * Este archivo funciona tanto en el middleware (Edge) como en la API (Node).
 */
export type Rol = "ADMINISTRADOR" | "PRESTADOR";

export interface Sesion {
  sub: string;          // id del usuario
  rol: Rol;
  est: string | null;   // id del establecimiento (solo prestadores)
  nombre: string;
  inicio: number;       // segundo en que comenzó la sesión (para el máximo de 8 h)
  exp?: number;
}

export const COOKIE_SESION = "cb_sesion";
export const DURACION_TOKEN_SEG = 15 * 60;       // el token dura 15 minutos
export const RENOVAR_ANTES_SEG = 5 * 60;         // se renueva si le quedan menos de 5 min
export const MAX_SESION_SEG = 8 * 60 * 60;       // la sesión completa dura máximo 8 horas

const EMISOR = "casablanca-destino-turistico";
const AUDIENCIA = "casablanca-portal";

function clave(): Uint8Array {
  const secreto = process.env.JWT_SECRET;
  if (!secreto || secreto.length < 32) {
    throw new Error("JWT_SECRET debe existir y tener al menos 32 caracteres");
  }
  return new TextEncoder().encode(secreto);
}

export async function firmarToken(s: Omit<Sesion, "exp">): Promise<string> {
  return new SignJWT({ rol: s.rol, est: s.est, nombre: s.nombre, inicio: s.inicio })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(s.sub)
    .setIssuer(EMISOR)
    .setAudience(AUDIENCIA)
    .setIssuedAt()
    .setExpirationTime(`${DURACION_TOKEN_SEG}s`)
    .sign(clave());
}

export async function verificarToken(token: string | undefined | null): Promise<Sesion | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, clave(), {
      algorithms: ["HS256"],
      issuer: EMISOR,
      audience: AUDIENCIA,
    });
    const inicio = Number(payload.inicio);
    if (!payload.sub || !inicio) return null;
    if (Date.now() / 1000 - inicio > MAX_SESION_SEG) return null; // pasó el máximo de 8 h
    if (payload.rol !== "ADMINISTRADOR" && payload.rol !== "PRESTADOR") return null;
    return {
      sub: payload.sub,
      rol: payload.rol,
      est: (payload.est as string | null) ?? null,
      nombre: String(payload.nombre ?? ""),
      inicio,
      exp: payload.exp,
    };
  } catch {
    return null; // firma inválida, token vencido o alterado
  }
}

export const opcionesCookie = {
  httpOnly: true,                                   // JavaScript del navegador no puede leerla
  secure: process.env.NODE_ENV === "production",    // solo viaja por HTTPS en producción
  sameSite: "strict" as const,                      // no se envía desde otros sitios (CSRF)
  path: "/",
  maxAge: DURACION_TOKEN_SEG,
};

export function inicioPorRol(rol: Rol): string {
  return rol === "ADMINISTRADOR" ? "/admin" : "/prestador";
}
