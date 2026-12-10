<<<<<<< HEAD
import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const columna = UUID_REGEX.test(id) ? 'id' : 'codigo_qr';

  const { data, error } = await supabaseAdmin
    .from('puntos_interes')
    .select('*, rutas_turisticas(id, nombre)')
    .eq(columna, id)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: 'Hito no encontrado' }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await req.json();

  const { data, error } = await supabaseAdmin
    .from('puntos_interes')
    .update({
      ruta_id: body.ruta_id,
      nombre: body.nombre?.trim(),
      descripcion: body.descripcion?.trim() || body.transcripcion?.trim(),
      imagen_url: body.imagen_url || null,
      latitud: Number(body.latitud),
      longitud: Number(body.longitud),
      horario_abre: body.horario_abre || null,
      horario_cierra: body.horario_cierra || null,
      audio_url: body.audio_url || null,
      transcripcion: body.transcripcion?.trim() || null,
      relato_titulo: body.relato_titulo?.trim() || null,
      narrador: body.narrador?.trim() || null,
      google_maps_url: body.google_maps_url?.trim() || null,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { estado } = await req.json();

  const { data, error } = await supabaseAdmin
    .from('puntos_interes')
    .update({ estado })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data);
=======
import { NextResponse } from 'next/server';
import { HITOS_INICIALES } from '@/lib/mockDb';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const hito = HITOS_INICIALES.find((item) => item.id === id) || HITOS_INICIALES[0];

  return NextResponse.json({
    id: hito.id,
    nombre: hito.nombre,
    ruta_turistica: hito.ruta_turistica,
    ubicacion: {
      google_maps_url: hito.google_maps_url,
      latitud: hito.latitud,
      longitud: hito.longitud,
    },
    multimedia: {
      imagen_url: hito.imagen_url,
      audio_url: hito.audio_url,
      transcripcion_wcag: hito.transcripcion_relato,
    },
    estado: hito.estado,
  });
>>>>>>> origin/main
}