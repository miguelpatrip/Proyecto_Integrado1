'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface FichaHitoSupabase {
  id: string;
  codigo_qr: string;
  nombre: string;
  descripcion: string | null;
  imagen_url: string | null;
  latitud: number;
  longitud: number;
  audio_url: string | null;
  transcripcion: string | null;
  relato_titulo: string | null;
  narrador: string | null;
  google_maps_url: string | null;
  rutas_turisticas?: { id: string; nombre: string } | null;
}

function ContenidoFichaHito() {
  const params = useParams<{ id: string }>();
  const [hito, setHito] = useState<FichaHitoSupabase | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!params?.id) return;

    fetch(`/api/hitos/${encodeURIComponent(params.id)}`, { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error('Hito patrimonial no encontrado en Supabase.');
        return res.json();
      })
      .then((data: FichaHitoSupabase) => setHito(data))
      .catch((err: Error) => setError(err.message));
  }, [params?.id]);

  if (error) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl p-8 text-center border border-red-200 space-y-4">
        <p className="text-red-700 font-bold">{error}</p>
        <Link href="/admin/hitos" className="text-sm text-blue-700 hover:underline">
          ← Volver al Gestor de Hitos
        </Link>
      </div>
    );
  }

  if (!hito) {
    return <div className="p-8 text-center text-slate-600">Cargando ficha patrimonial desde Supabase...</div>;
  }

  const mapsUrl =
    hito.google_maps_url ||
    `https://www.google.com/maps/search/?api=1&query=${hito.latitud},${hito.longitud}`;

  return (
    <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
      <div className="relative h-64 w-full bg-slate-200">
        {hito.imagen_url ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={hito.imagen_url}
            alt={hito.nombre}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-500 text-sm">
            Sin imagen de portada
          </div>
        )}
        <span className="absolute top-3 left-3 bg-blue-900/90 text-white text-xs font-semibold px-3 py-1 rounded-full">
          {hito.rutas_turisticas?.nombre || 'Ruta Turística Casablanca'}
        </span>
      </div>

      <div className="p-6 space-y-5">
        <div>
          <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded">
            {hito.codigo_qr}
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">{hito.nombre}</h1>
          <p className="text-xs text-slate-500 mt-1">
            Coordenadas GPS: {hito.latitud}, {hito.longitud}
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-900 mb-2">
            Audioguía Patrimonial {hito.relato_titulo ? `— ${hito.relato_titulo}` : ''}
          </p>
          {hito.audio_url ? (
            <audio controls src={hito.audio_url} className="w-full">
              Tu navegador no soporta el elemento de audio.
            </audio>
          ) : (
            <p className="text-xs text-slate-500">Este punto aún no tiene archivo de audio cargado.</p>
          )}
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-800 mb-1">
            Historia y Relato (Transcripción Accesible WCAG 2.1 AA)
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            {hito.transcripcion || hito.descripcion || 'Sin transcripción registrada.'}
          </p>
        </div>

        <div className="pt-2">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl transition shadow-sm"
          >
            Ver ficha y fotos en Google Maps
          </a>
        </div>

        <div className="border-t border-slate-200 pt-3 text-center">
          <Link href="/admin/hitos" className="text-xs text-blue-700 hover:underline">
            ← Volver al Gestor de Hitos
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function FichaHitoPage() {
  return (
    <main className="min-h-screen bg-[#F4F7FA] py-8 px-4">
      <Suspense fallback={<div className="p-8 text-center text-slate-600">Cargando ficha...</div>}>
        <ContenidoFichaHito />
      </Suspense>
    </main>
  );
}