"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Bowl } from "@/components/ui/Icons";
import { borrarProgreso, canjear, completadosEn, estaCanjeado } from "@/lib/progreso";
import { turistaApi } from "@/services";
import type { RutaResumen } from "@/types/turista";
import type { Idioma } from "@/types/turista";

export default function AlbumTurista() {
  const t = useTranslations("album");
  const tc = useTranslations("comun");
  const locale = useLocale() as Idioma;
  const [rutas, setRutas] = useState<RutaResumen[] | null>(null);
  const [error, setError] = useState(false);
  const [, setVersion] = useState(0); // fuerza releer el progreso local tras canjear o borrar
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    let activo = true;
    turistaApi
      .listarRutas(locale)
      .then((r) => activo && setRutas(r.datos))
      .catch(() => activo && setError(true));
    return () => {
      activo = false;
    };
  }, [locale]);

  function borrar() {
    if (!window.confirm(t("confirmarBorrar"))) return;
    borrarProgreso();
    setVersion((v) => v + 1);
    setMensaje(t("progresoBorrado"));
  }

  const filas = (rutas ?? []).map((r) => {
    const actual = completadosEn(r.hitoIds);
    const total = r.hitoIds.length;
    return { r, actual, total, pct: total ? Math.round((actual / total) * 100) : 0 };
  });
  const conPremio = filas.filter((f) => f.r.premio);

  return (
    <div className="flex flex-col gap-6 px-[35px] pb-6 pt-6">
      <section aria-labelledby="saludo" className="flex flex-col gap-1 rounded-md bg-casablanca-bg p-6">
        <h2 id="saludo" className="text-lg font-bold leading-7 text-ink">{t("saludo")}</h2>
        <p className="text-sm leading-5 text-muted">{t("intro")}</p>
      </section>

      <section aria-labelledby="progreso" className="flex flex-col gap-[19px]">
        <h2 id="progreso" className="text-lg font-bold leading-7 text-ink">{t("progreso")}</h2>

        {error && <p role="alert">{tc("sinDatos")}</p>}
        {rutas?.length === 0 && <p>{t("sinRutas")}</p>}

        <ul className="flex flex-col gap-[19px]">
          {filas.map(({ r, actual, total, pct }) => (
            <li key={r.id} className="flex flex-col gap-4 rounded-2xl border border-casablanca-blue p-4">
              <div className="flex items-center justify-between text-sm font-bold leading-5 text-casablanca-txt1">
                <p>{r.nombre}</p>
                <p>{pct}%</p>
              </div>
              <div
                role="progressbar"
                aria-label={r.nombre}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={pct}
                className="h-2.5 overflow-hidden rounded-full bg-casablanca-bg"
              >
                <div className="h-full rounded-full bg-casablanca-green transition-[width] duration-500" style={{ width: `${pct}%` }} />
              </div>
              <p className="text-sm leading-5 text-muted">{t("hitosDeTotal", { actual, total })}</p>
            </li>
          ))}
        </ul>
      </section>

      {conPremio.length > 0 && (
        <section aria-labelledby="premios" className="flex flex-col gap-[10px]">
          <h2 id="premios" className="text-lg font-bold leading-7 text-ink">{t("premios")}</h2>
          <ul className="flex flex-col gap-4">
            {conPremio.map(({ r, pct }) => {
              const canjeado = estaCanjeado(r.id);
              return (
                <li key={r.id} className={`flex flex-col items-start gap-2 rounded-md bg-casablanca-bg p-6 ${pct === 100 && !canjeado ? "celebrar" : ""}`}>
                  <h3 className="text-lg font-bold leading-7 text-ink">{r.premio?.titulo}</h3>
                  <p className="text-sm leading-5 text-muted">{r.premio?.descripcion}</p>
                  <Button
                    variante="azul"
                    disabled={pct < 100 || canjeado}
                    onClick={() => {
                      canjear(r.id);
                      setVersion((v) => v + 1);
                    }}
                  >
                    <Bowl className="size-5" aria-hidden="true" />
                    {canjeado ? t("canjeado") : t("canjear")}
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Control de datos del visitante (Ev2, HU-06). No está en el wireframe. */}
      <div>
        <button type="button" onClick={borrar} className="min-h-11 text-sm font-medium text-casablanca-blue underline">
          {t("borrar")}
        </button>
        <p role="status" className="text-sm text-muted">{mensaje}</p>
      </div>
    </div>
  );
}
