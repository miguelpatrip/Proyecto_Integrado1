import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

const rutaSchema = z.object({
  nombre: z.string().trim().min(1).max(100),
  descripcion: z.string().trim().min(1),
  categoria: z.string().trim().min(1).max(40),
  distancia_km: z.coerce.number().positive().max(999.99),
  imagen_url: z.string().trim().url().nullable().or(z.literal('')).optional(),
});

const estadoSchema = z.object({
  estado: z.enum(['ACTIVO', 'INACTIVO']),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const parsed = rutaSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'Revisa los datos de la ruta.' }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from('rutas_turisticas')
    .update({
      ...parsed.data,
      imagen_url: parsed.data.imagen_url || null,
      actualizado_en: new Date().toISOString(),
    })
    .eq('id', id)
    .select('id, nombre, descripcion, categoria, distancia_km, imagen_url, estado')
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  if (!data) {
    return NextResponse.json({ error: 'Ruta no encontrada.' }, { status: 404 });
  }
  return NextResponse.json(data);
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const parsed = estadoSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'El estado de la ruta no es válido.' }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from('rutas_turisticas')
    .update({ estado: parsed.data.estado, actualizado_en: new Date().toISOString() })
    .eq('id', id)
    .select('id, nombre, estado')
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  if (!data) {
    return NextResponse.json({ error: 'Ruta no encontrada.' }, { status: 404 });
  }
  return NextResponse.json(data);
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const { data, error } = await supabaseAdmin
    .from('rutas_turisticas')
    .update({ estado: 'INACTIVO', actualizado_en: new Date().toISOString() })
    .eq('id', id)
    .select('id, nombre, estado')
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  if (!data) {
    return NextResponse.json({ error: 'Ruta no encontrada.' }, { status: 404 });
  }
  return NextResponse.json(data);
}
