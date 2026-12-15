import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

const insigniaSchema = z.object({
  nombre: z.string().trim().min(1).max(60),
  descripcion: z.string().trim().min(1).max(200),
  premio: z.string().trim().min(1).max(150),
  activa: z.boolean(),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const parsed = insigniaSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'Revisa los datos del premio.' }, { status: 400 });
  }

  const valores = { ruta_id: id, ...parsed.data };
  let resultado = await supabaseAdmin
    .from('insignias')
    .upsert(valores, { onConflict: 'ruta_id' })
    .select('id, ruta_id, nombre, descripcion, premio, activa')
    .single();

  if (
    resultado.error?.code === '23502' &&
    resultado.error.message.includes('icono_url')
  ) {
    resultado = await supabaseAdmin
      .from('insignias')
      .upsert({ ...valores, icono_url: '/media/escudo.png' }, { onConflict: 'ruta_id' })
      .select('id, ruta_id, nombre, descripcion, premio, activa')
      .single();
  }

  if (resultado.error) {
    return NextResponse.json({ error: resultado.error.message }, { status: 400 });
  }
  return NextResponse.json(resultado.data);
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
