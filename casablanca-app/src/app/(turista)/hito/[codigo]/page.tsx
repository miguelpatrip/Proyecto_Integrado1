/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { HitoRepository } from "@/repositories/HitoRepository";
import RegistrarVisita from "@/components/RegistrarVisita";
import ComoLlegar from "@/components/ComoLlegar";

export const dynamic = "force-dynamic";

export default async function FichaHito({ params }: { params: Promise<{ codigo: string }> }) {
  const codigo = decodeURIComponent((await params).codigo).toUpperCase();
  if (!/^QR-[A-Z0-9-]{2,60}$/.test(codigo)) notFound();
  const hito = await new HitoRepository().buscarActivoPorCodigo(codigo);
  if (!hito) notFound();

  return (
    <main>
      <div className="relative">
        <img src={hito.imagen_url} alt={`Fotografía de ${hito.nombre}`} className="h-64 w-full object-cover" />
        <Link href="/" className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-sm font-semibold text-marino">
          ← Volver
        </Link>
      </div>

      <article className="space-y-5 px-5 py-6">
        <header>
          <p className="text-sm font-semibold uppercase tracking-wide text-accion">
            {hito.ruta?.nombre} · Hito {hito.orden}
          </p>
          <h1 className="text-3xl font-bold text-marino">{hito.nombre}</h1>
        </header>

        <RegistrarVisita codigo={hito.codigo_qr} audioUrl={hito.audio_url} />

        <p className="text-lg leading-relaxed">{hito.descripcion}</p>

        {hito.audio_url && (
          <section className="tarjeta p-4" aria-labelledby="titulo-audio">
            <h2 id="titulo-audio" className="mb-2 font-bold text-marino">🎧 Audioguía</h2>
            {/* preload="none": no gasta datos ni suena solo (el turista decide cuándo escuchar) */}
            <audio controls preload="none" src={hito.audio_url} className="w-full">
              Tu navegador no puede reproducir el audio.
            </audio>
            {hito.transcripcion && (
              <details className="mt-3">
                <summary className="cursor-pointer font-semibold text-marino">Leer transcripción</summary>
                <p className="mt-2 text-slate-700">{hito.transcripcion}</p>
              </details>
            )}
          </section>
        )}

        <ComoLlegar lat={Number(hito.latitud)} lng={Number(hito.longitud)} />
      </article>
    </main>
  );
}
