import { SignJWT, jwtVerify } from 'jose';

export const COOKIE_NAME = 'casablanca_token';

export interface SessionPayload {
  sub: string;
  correo: string;
  rol: 'ADMINISTRADOR' | 'PRESTADOR';
  establecimientoId: string | null;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET no está configurado o es demasiado corto.');
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    correo: payload.correo,
    rol: payload.rol,
    establecimientoId: payload.establecimientoId,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || !payload.rol || !payload.correo) return null;
    return {
      sub: payload.sub,
      correo: String(payload.correo),
      rol: payload.rol as 'ADMINISTRADOR' | 'PRESTADOR',
      establecimientoId: payload.establecimientoId ? String(payload.establecimientoId) : null,
    };
  } catch {
    return null;
  }
}