import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';


export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('puntos_interes')
    .select(`
      *,
      rutas_turisticas ( id, nombre, categoria ),
      visitas_turista ( count )
    `)
    .order('creado_en', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const formateados = (data ?? []).map((item) => ({
    ...item,
    ruta_nombre: item.rutas_turisticas?.nombre ?? 'Sin ruta asignada',
    lecturas_qr: item.visitas_turista?.[0]?.count ?? 0,
  }));

  return NextResponse.json(formateados);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  if (!body.ruta_id || !body.nombre) {
    return NextResponse.json({ error: 'Ruta y nombre son obligatorios' }, { status: 400 });
  }

  // Calcular orden correlativo dentro de la ruta
  const { count } = await supabaseAdmin
    .from('puntos_interes')
    .select('*', { count: 'exact', head: true })
    .eq('ruta_id', body.ruta_id);

  const siguienteOrden = (count ?? 0) + 1;
  const codigoQr =
    body.codigo_qr?.trim() ||
    `QR-CB-${String(siguienteOrden).padStart(2, '0')}-${Date.now().toString().slice(-4)}`;

  const { data, error } = await supabaseAdmin
    .from('puntos_interes')
    .insert([
      {
        ruta_id: body.ruta_id,
        codigo_qr: codigoQr,
        nombre: body.nombre.trim(),
        descripcion: body.descripcion?.trim() || body.transcripcion?.trim() || '',
        imagen_url: body.imagen_url || null,
        latitud: Number(body.latitud),
        longitud: Number(body.longitud),
        orden: siguienteOrden,
        estado: 'ACTIVO',
        horario_abre: body.horario_abre || '09:00',
        horario_cierra: body.horario_cierra || '18:00',
        audio_url: body.audio_url || null,
        transcripcion: body.transcripcion?.trim() || null,
        relato_titulo: body.relato_titulo?.trim() || `Relato: ${body.nombre.trim()}`,
        narrador: body.narrador?.trim() || 'Archivo Patrimonial Municipal',
        google_maps_url: body.google_maps_url?.trim() || null,
      },
    ])
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data, { status: 201 });
}