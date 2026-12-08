'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { PuntoInteres } from '@/types/database';
import { obtenerHitosLocal } from '@/lib/mockDb';

function ContenidoFichaHito() {
  const params = useParams<{ id: string }>();
  const [hito, setHito] = useState<PuntoInteres | null>(null);

  useEffect(() => {
    const lista = obtenerHitosLocal();
    const encontrado = lista.find((item) => item.id === params.id) || lista[0];
    setHito(encontrado);
  }, [params.id]);

  if (!hito) {
    return <div className="p-8 text-center text-slate-600">Cargando ficha patrimonial...</div>;
  }

  return (
    <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
      <div className="relative h-64 w-full bg-slate-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={hito.imagen_url}
          alt={hito.nombre}
          className="w-full h-full object-cover"
        />
        <span className="absolute top-3 left-3 bg-blue-900/90 text-white text-xs font-semibold px-3 py-1 rounded-full">
          {hito.ruta_turistica}
        </span>
      </div>

      <div className="p-6 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{hito.nombre}</h1>
          <p className="text-xs text-slate-500 mt-1">
            Coordenadas GPS: {hito.latitud}, {hito.longitud}
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-900 mb-2">
            Audioguía Patrimonial ({hito.audio_nombre})
          </p>
          <audio controls src={hito.audio_url} className="w-full">
            Tu navegador no soporta el elemento de audio.
          </audio>
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-800 mb-1">
            Historia y Relato (Transcripción Accesible WCAG 2.1 AA)
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            {hito.transcripcion_relato}
          </p>
        </div>

        <div className="pt-2">
          <a
            href={hito.google_maps_url}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl transition shadow-sm"
          >
            Ver ficha y fotos en Google Maps
          </a>
        </div>

        <div className="border-t border-slate-200 pt-3 text-center">
          <Link href="/admin/hitos" className="text-xs text-blue-700 hover:underline">
            ← Volver al Panel Administrativo
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function FichaPublicaHitoPage() {
  return (
    <main className="min-h-screen bg-slate-100 py-8 px-4">
      <Suspense
        fallback={
          <div className="p-8 text-center text-slate-600">
            Cargando ficha patrimonial...
          </div>
        }
      >
        <ContenidoFichaHito />
      </Suspense>
    </main>
  );
}