import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

const insigniaSchema = z.object({
  nombre: z.string().trim().min(1).max(60),
  descripcion: z.string().trim().min(1).max(200),
  premio: z.string().trim().min(1).max(150),
  icono_url: z.string().trim().url(),
  activa: z.boolean(),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const parsed = insigniaSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'Revisa los datos del premio.' }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from('insignias')
    .upsert({ ruta_id: id, ...parsed.data }, { onConflict: 'ruta_id' })
    .select('id, ruta_id, nombre, descripcion, premio, activa')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json(data);
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const { data, error } = await supabaseAdmin
    .from('insignias')
    .update({ activa: false })
    .eq('ruta_id', id)
    .select('id, ruta_id, activa')
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ eliminada: Boolean(data) });
}
