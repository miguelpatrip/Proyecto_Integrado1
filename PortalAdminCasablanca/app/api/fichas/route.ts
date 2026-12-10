import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('registros_demograficos')
    .select('*')
    .order('creado_en', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  if (!body.procedencia || !body.rango_etario || !body.motivo_visita) {
    return NextResponse.json(
      { error: 'Procedencia, rango etario y motivo de visita son obligatorios' },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from('registros_demograficos')
    .insert([
      {
        rut_establecimiento: body.rut_establecimiento ? String(body.rut_establecimiento).trim() : null,
        procedencia: String(body.procedencia).trim(),
        rango_etario: String(body.rango_etario).trim(),
        sexo_voluntario: body.sexo_voluntario || 'Prefiere no responder',
        motivo_visita: String(body.motivo_visita).trim(),
        dias_estadia: Number(body.dias_estadia ?? 1),
        gasto_diario: body.gasto_diario || null,
        primera_visita: Boolean(body.primera_visita ?? true),
        intencion_regreso: body.intencion_regreso || null,
        fecha_registro: body.fecha_registro || new Date().toISOString().split('T')[0],
      },
    ])
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data, { status: 201 });
}