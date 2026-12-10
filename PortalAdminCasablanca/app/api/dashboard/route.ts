import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function GET() {
  const [resHitos, resVisitas, resFichas] = await Promise.all([
    supabaseAdmin
      .from('puntos_interes')
      .select('id, codigo_qr, nombre, estado, latitud, longitud, rutas_turisticas(nombre), visitas_turista(count)')
      .order('orden', { ascending: true }),
    supabaseAdmin
      .from('visitas_turista')
      .select('id, idioma, modo_offline, fecha_hora, navegador, puntos_interes(nombre, codigo_qr)')
      .order('fecha_hora', { ascending: false })
      .limit(200),
    supabaseAdmin
      .from('registros_demograficos')
      .select('*')
      .order('creado_en', { ascending: false }),
  ]);

  if (resHitos.error || resVisitas.error || resFichas.error) {
    return NextResponse.json(
      {
        error:
          resHitos.error?.message ||
          resVisitas.error?.message ||
          resFichas.error?.message,
      },
      { status: 500 }
    );
  }

  const hitos = (resHitos.data ?? []).map((h) => ({
    ...h,
    ruta_turistica: (h.rutas_turisticas as { nombre?: string } | null)?.nombre ?? 'Sin ruta',
    lecturas_qr: (h.visitas_turista as { count?: number }[] | null)?.[0]?.count ?? 0,
  }));

  return NextResponse.json({
    hitos,
    visitas: resVisitas.data ?? [],
    fichas: resFichas.data ?? [],
  });
}