import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

const isSafeText = (val: string) =>
  !/[<>]/.test(val) && !/(['"])\s*or\s*\1?\d/i.test(val) && !/--|;/.test(val);

const safeString = (max: number) =>
  z.string().trim().min(1).max(max).refine(isSafeText, 'Caracteres no permitidos');

const optionalSafeString = (max: number) =>
  z.string().trim().max(max).refine(isSafeText, 'Caracteres no permitidos').nullable().optional();

const fichaSchema = z
  .object({
    rut_establecimiento: optionalSafeString(20),
    procedencia: safeString(100),
    rango_etario: safeString(60),
    sexo_voluntario: optionalSafeString(40),
    motivo_visita: safeString(100),
    dias_estadia: z.coerce.number().int().min(0).max(60).default(1),
    gasto_diario: optionalSafeString(80),
    primera_visita: z.boolean().default(true),
    intencion_regreso: optionalSafeString(80),
    fecha_registro: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido')
      .optional(),
    consentimiento: z.literal(true).optional(),
  })
  .strict();

export async function GET(req: NextRequest) {
  const rol = req.headers.get('x-usuario-rol');
  if (rol !== 'ADMINISTRADOR') {
    return NextResponse.json(
      { error: 'Acceso denegado: requiere rol ADMINISTRADOR' },
      { status: 403 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from('registros_demograficos')
    .select('*')
    .order('creado_en', { ascending: false });

  if (error) {
    return NextResponse.json({ error: 'Error al consultar registros' }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = fichaSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Datos inválidos o campos no permitidos' },
        { status: 400 }
      );
    }

    const d = parsed.data;

    const { data, error } = await supabaseAdmin
      .from('registros_demograficos')
      .insert([
        {
          rut_establecimiento: d.rut_establecimiento ?? null,
          procedencia: d.procedencia,
          rango_etario: d.rango_etario,
          sexo_voluntario: d.sexo_voluntario || 'Prefiere no responder',
          motivo_visita: d.motivo_visita,
          dias_estadia: d.dias_estadia,
          gasto_diario: d.gasto_diario ?? null,
          primera_visita: d.primera_visita,
          intencion_regreso: d.intencion_regreso ?? null,
          fecha_registro: d.fecha_registro || new Date().toISOString().split('T')[0],
        },
      ])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: 'No se pudo registrar la ficha' }, { status: 400 });
    }

    const usuarioId = req.headers.get('x-usuario-id');
    if (usuarioId && data?.id) {
      await supabaseAdmin.from('auditoria').insert({
        usuario_id: usuarioId,
        accion: 'CREAR',
        entidad: 'registros_demograficos',
        entidad_id: data.id,
        detalle: { procedencia: d.procedencia },
      });
    }

    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Solicitud inválida' }, { status: 400 });
  }
}