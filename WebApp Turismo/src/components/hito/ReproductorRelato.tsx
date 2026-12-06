"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Download, Pause, Play, VolumeHigh } from "@/components/ui/Icons";
import { formatearTiempo } from "@/lib/geo";
import type { FichaHito } from "@/types/turista";

const CACHE_AUDIO = "casablanca-audio-v1";
type Descarga = "pendiente" | "descargando" | "guardado" | "error";

/** Tarjeta «Audio-hito» de Figma: título, narrador, reproductor propio y «Descargar audio». */
export default function ReproductorRelato({ relato }: { relato: NonNullable<FichaHito["relato"]> }) {
  const t = useTranslations("hito");
  const audio = useRef<HTMLAudioElement>(null);
  const [fuente, setFuente] = useState(relato.audioUrl);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [actual, setActual] = useState(0);
  const [duracion, setDuracion] = useState(0);
  const [silencio, setSilencio] = useState(false);
  const [descarga, setDescarga] = useState<Descarga>("pendiente");

  // Si el audio ya se descargó, se reproduce desde el teléfono (funciona sin señal)
  useEffect(() => {
    if (!("caches" in window)) return;
    let urlObjeto: string | null = null;
    let activo = true;
    (async () => {
      const cache = await caches.open(CACHE_AUDIO);
      const guardado = await cache.match(relato.audioUrl);
      if (!guardado || !activo) return;
      urlObjeto = URL.createObjectURL(await guardado.blob());
      setFuente(urlObjeto);
      setDescarga("guardado");
    })().catch(() => {});
    return () => {
      activo = false;
      if (urlObjeto) URL.revokeObjectURL(urlObjeto);
    };
  }, [relato.audioUrl]);

  async function descargar() {
    setDescarga("descargando");
    try {
      const res = await fetch(relato.audioUrl, { mode: "cors" });
      if (!res.ok) throw new Error(String(res.status));
      await (await caches.open(CACHE_AUDIO)).put(relato.audioUrl, res);
      setDescarga("guardado");
    } catch {
      setDescarga("error");
    }
  }

  function alternar() {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {}); // nunca se reproduce solo: siempre por acción del turista
    else a.pause();
  }

  return (
    <section aria-label={relato.titulo} className="flex flex-col items-center gap-4 rounded-md border-[0.5px] border-casablanca-blue bg-white p-4 shadow-sm">
      <div className="flex w-full flex-col gap-2">
        <h2 className="text-lg font-bold leading-7 text-black">{relato.titulo}</h2>
        {relato.narrador && <p className="text-xs leading-4 text-black">{t("narrador", { nombre: relato.narrador })}</p>}
      </div>

      <audio
        ref={audio}
        src={fuente}
        preload="none"
        muted={silencio}
        onPlay={() => setReproduciendo(true)}
        onPause={() => setReproduciendo(false)}
        onEnded={() => setReproduciendo(false)}
        onTimeUpdate={(e) => setActual(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuracion(e.currentTarget.duration)}
      />

      <div className="flex h-[75px] w-full items-center gap-2 p-2 text-sm font-medium text-casablanca-txt1">
        <button
          type="button"
          onClick={alternar}
          aria-label={reproduciendo ? t("pausar") : t("reproducir")}
          className="grid size-12 shrink-0 place-items-center rounded-full bg-casablanca-blue text-casablanca-gold"
        >
          {reproduciendo ? <Pause className="size-6" aria-hidden="true" /> : <Play className="size-6" aria-hidden="true" />}
        </button>
        <span className="w-8 text-center tabular-nums">{formatearTiempo(actual)}</span>
        <input
          type="range"
          aria-label={t("posicion")}
          min={0}
          max={duracion || 0}
          step={0.1}
          value={actual}
          disabled={!duracion}
          onChange={(e) => {
            if (audio.current) audio.current.currentTime = Number(e.target.value);
          }}
          className="rango-relato min-w-0 flex-1"
        />
        <span className="w-8 text-center tabular-nums">{formatearTiempo(duracion)}</span>
        <button
          type="button"
          onClick={() => setSilencio((s) => !s)}
          aria-label={silencio ? t("activarSonido") : t("silenciar")}
          aria-pressed={silencio}
          className={`grid size-8 shrink-0 place-items-center ${silencio ? "opacity-40" : ""}`}
        >
          <VolumeHigh className="size-6" aria-hidden="true" />
        </button>
      </div>

      {descarga === "guardado" ? (
        <p role="status" className="text-sm font-medium text-casablanca-green-dark">{t("audioGuardado")}</p>
      ) : (
        <Button variante="dorado" tamano="sm" onClick={descargar} disabled={descarga === "descargando"}>
          {descarga === "descargando" ? t("descargando") : t("descargarAudio")}
          <Download className="size-5" aria-hidden="true" />
        </Button>
      )}
      {descarga === "error" && <p role="alert" className="text-sm text-casablanca-red">{t("errorDescarga")}</p>}

      {/* Accesibilidad (WCAG 1.2.1, requisito de la Ev2): transcripción del audio. No está en el wireframe. */}
      <details className="w-full text-sm text-casablanca-txt2">
        <summary className="min-h-8 cursor-pointer font-medium text-casablanca-blue">{t("verTranscripcion")}</summary>
        <p className="mt-2 whitespace-pre-line">{relato.transcripcion ?? t("sinTranscripcion")}</p>
      </details>
    </section>
  );
}
