import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { COOKIE_NAME, signSessionToken } from '@/lib/auth';

const loginSchema = z.object({
  correo: z.string().email().max(120),
  password: z.string().min(1).max(128),
}).strict();

const MAX_ATTEMPTS = 5;
const BLOCK_MS = 15 * 60 * 1000; // 15 minutos
const failedAttempts = new Map<string, { count: number; blockedUntil: number }>();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 400 });
    }

    const correo = parsed.data.correo.trim().toLowerCase();
    const password = parsed.data.password;

    // 1. Verificar bloqueo por fuerza bruta
    const attempt = failedAttempts.get(correo);
    if (attempt && attempt.blockedUntil > Date.now()) {
      return NextResponse.json(
        { error: 'Cuenta bloqueada temporalmente por múltiples intentos fallidos. Intenta en 15 minutos.' },
        { status: 429 }
      );
    }

    // 2. Buscar usuario activo en Supabase
    const { data: usuario, error: dbError } = await supabaseAdmin
      .from('usuarios')
      .select('id, correo, hash_contrasena, estado, establecimiento_id, roles(nombre)')
      .eq('correo', correo)
      .single();

const rolesData = usuario?.roles as unknown as { nombre?: string } | { nombre?: string }[] | null | undefined;
    const rolNombre = Array.isArray(rolesData) ? rolesData[0]?.nombre : rolesData?.nombre;

    const passwordValida =
      usuario &&
      usuario.estado === 'ACTIVO' &&
      (rolNombre === 'ADMINISTRADOR' || rolNombre === 'PRESTADOR') &&
      (await bcrypt.compare(password, usuario.hash_contrasena));

    if (dbError || !passwordValida) {
      const current = failedAttempts.get(correo) ?? { count: 0, blockedUntil: 0 };
      const nextCount = current.count + 1;
      failedAttempts.set(correo, {
        count: nextCount,
        blockedUntil: nextCount >= MAX_ATTEMPTS ? Date.now() + BLOCK_MS : 0,
      });

      return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 });
    }

    // 3. Limpiar intentos fallidos y emitir JWT
    failedAttempts.delete(correo);

    const token = await signSessionToken({
      sub: usuario.id,
      correo: usuario.correo,
      rol: rolNombre,
      establecimientoId: usuario.establecimiento_id ?? null,
    });

    // 4. Registrar inicio de sesión en auditoria y actualizar ultimo_acceso
    await Promise.allSettled([
      supabaseAdmin
        .from('usuarios')
        .update({ ultimo_acceso: new Date().toISOString() })
        .eq('id', usuario.id),
      supabaseAdmin.from('auditoria').insert({
        usuario_id: usuario.id,
        accion: 'INICIAR_SESION',
        entidad: 'usuarios',
        entidad_id: usuario.id,
        detalle: { rol: rolNombre },
      }),
    ]);

    // 5. Responder con cookie HttpOnly, Secure y SameSite=Strict
    const res = NextResponse.json({
      ok: true,
      rol: rolNombre,
      correo: usuario.correo,
    });

    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 8, // 8 horas
    });

    return res;
  } catch {
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}