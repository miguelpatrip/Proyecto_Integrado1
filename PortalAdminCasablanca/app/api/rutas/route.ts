import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { z } from 'zod';

const rutaSchema = z.object({
  nombre: z.string().trim().min(1).max(100),
  descripcion: z.string().trim().min(1),
  categoria: z.string().trim().min(1).max(40),
  distancia_km: z.coerce.number().positive().max(999.99),
  imagen_url: z.string().trim().url().nullable().or(z.literal('')).optional(),
});

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('rutas_turisticas')
    .select('id, nombre, descripcion, categoria, distancia_km, imagen_url, estado, insignias(nombre, descripcion, premio, icono_url, activa)')
    .order('nombre', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  const parsed = rutaSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'Revisa los datos de la ruta.' }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from('rutas_turisticas')
    .insert({
      ...parsed.data,
      imagen_url: parsed.data.imagen_url || null,
      estado: 'ACTIVO',
    })
    .select('id, nombre, descripcion, categoria, distancia_km, imagen_url, estado')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json(data, { status: 201 });
}