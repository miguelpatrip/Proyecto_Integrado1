import { NextRequest, NextResponse } from 'next/server';
import { COOKIE_NAME, verifySessionToken } from '@/lib/auth';

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const method = req.method;

  // La ficha individual de un hito es pública; los listados administrativos no.
  if (method === 'GET' && pathname.startsWith('/api/hitos/')) {
    return NextResponse.next();
  }

  const token = req.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;
  const isApi = pathname.startsWith('/api/');

  // Sin sesión válida -> 401 en API o redirección al login en páginas
  if (!session) {
    if (isApi) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/', req.url));
  }

  // Rutas exclusivas de ADMINISTRADOR
  const adminOnly =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/api/dashboard') ||
    pathname.startsWith('/api/upload') ||
    pathname === '/api/hitos' ||
    pathname.startsWith('/api/rutas') ||
    (pathname.startsWith('/api/hitos/') && method !== 'GET');

  if (adminOnly && session.rol !== 'ADMINISTRADOR') {
    if (isApi) {
      return NextResponse.json({ error: 'Acceso denegado: requiere rol ADMINISTRADOR' }, { status: 403 });
    }
    return NextResponse.redirect(new URL('/prestador/ficha', req.url));
  }

  // Inyectar datos verificados del JWT en encabezados internos para los Route Handlers
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-usuario-id', session.sub);
  requestHeaders.set('x-usuario-rol', session.rol);
  if (session.establecimientoId) {
    requestHeaders.set('x-establecimiento-id', session.establecimientoId);
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/prestador/:path*',
    '/api/dashboard/:path*',
    '/api/fichas/:path*',
    '/api/hitos/:path*',
    '/api/rutas/:path*',
    '/api/upload/:path*',
  ],
};