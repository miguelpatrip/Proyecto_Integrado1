"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/Button";
import { ChevronRight } from "@/components/ui/Icons";
import Imagen from "@/components/ui/Imagen";
import { turistaApi } from "@/services";
import type { RutaResumen } from "@/types/turista";
import type { Idioma } from "@/types/turista";

export default function RutasRecomendadas() {
  const t = useTranslations("inicio");
  const tc = useTranslations("comun");
  const locale = useLocale() as Idioma;
  const [rutas, setRutas] = useState<RutaResumen[] | null>(null);
  const [error, setError] = useState(false);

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

  return (
    <section aria-labelledby="titulo-rutas" className="mx-9 flex flex-col items-center gap-8 py-8">
      <div className="flex w-full flex-col gap-4">
        <h2 id="titulo-rutas" className="text-lg font-bold leading-7 text-black">{t("rutas")}</h2>

        {error && <p role="alert">{tc("sinDatos")}</p>}
        {rutas?.length === 0 && <p>{t("sinRutas")}</p>}

        <ul className="flex flex-col gap-4">
          {rutas?.map((r) => (
            <li key={r.id}>
              {/* El destino del detalle de ruta no está en los wireframes: se abre el mapa filtrado por la ruta */}
              <Link
                href={`/lugares?ruta=${encodeURIComponent(r.id)}`}
                className="flex items-center gap-2 rounded-xl border border-casablanca-bg bg-white p-4 shadow-md"
              >
                <Imagen src={r.imagenUrl} className="size-16 shrink-0 rounded-lg" />
                <div className="flex min-w-0 flex-1 flex-col items-start gap-[5px]">
                  <p className="text-sm font-bold leading-[17.5px] text-[#0f172a]">{r.nombre}</p>
                  <p className="text-xs leading-4 text-[#64748b]">
                    {t("descripcionRuta", { descripcion: r.descripcion, km: r.distanciaKm.toLocaleString("en", { maximumFractionDigits: 1 }) })}
                  </p>
                  <span className="rounded-md bg-casablanca-blue px-2 py-0.5 text-[11px] font-semibold leading-[16.5px] text-white">
                    {t("hitos", { count: r.hitoIds.length })}
                  </span>
                </div>
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-casablanca-blue/[0.06]">
                  <ChevronRight className="size-6" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <ButtonLink href="/lugares" variante="dorado">{t("verTodas")}</ButtonLink>
    </section>
  );
}
