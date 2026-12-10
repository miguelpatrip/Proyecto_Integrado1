import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';


export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('rutas_turisticas')
    .select('id, nombre, categoria, estado')
    .order('nombre', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data ?? []);
}