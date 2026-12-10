import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  const bucket = (formData.get('bucket') as string) || 'audioguias';

  if (!file) {
    return NextResponse.json({ error: 'No se recibiÃ³ ningÃºn archivo' }, { status: 400 });
  }

  if (!['audioguias', 'imagenes-hitos'].includes(bucket)) {
    return NextResponse.json({ error: 'Bucket no permitido' }, { status: 400 });
  }

  const nombreLimpio = file.name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '_');

  const rutaArchivo = `${Date.now()}_${nombreLimpio}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabaseAdmin.storage
    .from(bucket)
    .upload(rutaArchivo, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data } = supabaseAdmin.storage.from(bucket).getPublicUrl(rutaArchivo);

  return NextResponse.json({
    url: data.publicUrl,
    nombre: file.name,
  });
}