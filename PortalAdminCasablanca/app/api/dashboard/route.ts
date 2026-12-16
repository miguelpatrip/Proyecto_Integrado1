import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import {
  ETIQUETA_PROTEGIDA,
  K_MIN,
  normalizarPais,
  paisesParaFiltro,
  resumirSeguro,
  type FichaAnonima,
} from '@/lib/kAnonimato';

export async function GET(req: NextRequest) {
  const pais = (req.nextUrl.searchParams.get('pais') ?? 'TODOS').trim() || 'TODOS';

  const [resHitos, resFichas] = await Promise.all([
    supabaseAdmin
      .from('puntos_interes')
      .select('id, codigo_qr, nombre, estado, latitud, longitud, rutas_turisticas(nombre), visitas_turista(count)')
      .order('orden', { ascending: true }),
    // Solo las columnas necesarias para las estadísticas. Las fichas nunca salen del servidor.
    supabaseAdmin
      .from('registros_demograficos')
      .select('procedencia, rango_etario, motivo_visita, dias_estadia, gasto_diario, primera_visita, intencion_regreso'),
  ]);

  if (resHitos.error || resFichas.error) {
    return NextResponse.json(
      { error: resHitos.error?.message || resFichas.error?.message },
      { status: 500 }
    );
  }

  const hitos = (resHitos.data ?? []).map((h) => ({
    ...h,
    ruta_turistica: (h.rutas_turisticas as { nombre?: string } | null)?.nombre ?? 'Sin ruta',
    lecturas_qr: (h.visitas_turista as { count?: number }[] | null)?.[0]?.count ?? 0,
  }));

  const fichas = (resFichas.data ?? []) as FichaAnonima[];
  const grupo =
    pais === 'TODOS'
      ? fichas
      : fichas.filter((f) => normalizarPais(f.procedencia).toLowerCase() === pais.toLowerCase());

  // El navegador recibe solo cifras agregadas, con el k-anonimato ya aplicado.
  return NextResponse.json({
    kMin: K_MIN,
    etiquetaProtegida: ETIQUETA_PROTEGIDA,
    pais,
    hitos,
    paises: paisesParaFiltro(fichas),
    totalGeneral: fichas.length >= K_MIN ? fichas.length : null,
    resumen: resumirSeguro(grupo),
  });
}
