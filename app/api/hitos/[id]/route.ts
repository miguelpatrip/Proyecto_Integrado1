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
}