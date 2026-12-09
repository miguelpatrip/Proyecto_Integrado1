"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import ReproductorRelato from "./ReproductorRelato";
import AlertDialog from "@/components/ui/AlertDialog";
import { Button } from "@/components/ui/Button";
import { ArrowRight, ChevronLeft } from "@/components/ui/Icons";
import Imagen from "@/components/ui/Imagen";
import { marcarCompletado } from "@/lib/progreso";
import { turistaApi } from "@/services";
import type { FichaHito as Ficha, Idioma } from "@/types/turista";

type Estado =
  | { tipo: "cargando" }
  | { tipo: "no-existe" }
  | { tipo: "error" }
  | { tipo: "ok"; ficha: Ficha; desdeCache: boolean };

export default function FichaHito({ id }: { id: string }) {
  const t = useTranslations("hito");
  const tc = useTranslations("comun");
  const locale = useLocale() as Idioma;
  const router = useRouter();
  const [estado, setEstado] = useState<Estado>({ tipo: "cargando" });
  const [resultado, setResultado] = useState<"nuevo" | "duplicado" | null>(null);

  useEffect(() => {
    let activo = true;
    turistaApi
      .obtenerFicha(id, locale)
      .then((r) => {
        if (!activo) return;
        if (!r) return setEstado({ tipo: "no-existe" });
        setEstado({ tipo: "ok", ficha: r.datos, desdeCache: r.desdeCache });
        // Visita leída desde la copia local: queda en cola y se envía al volver la señal
        if (r.desdeCache) {
          void turistaApi.registrarVisita({ hitoId: id, idioma: locale, modoOffline: true, fechaHora: new Date().toISOString() });
        }
      })
      .catch(() => activo && setEstado({ tipo: "error" }));
    return () => {
      activo = false;
    };
  }, [id, locale]);

  function volver() {
    if (window.history.length > 1) router.back();
    else router.push("/");
  }

  if (estado.tipo === "cargando") return <p className="p-6">{tc("cargando")}</p>;

  if (estado.tipo === "no-existe" || estado.tipo === "error") {
    const noExiste = estado.tipo === "no-existe";
    return (
      <div className="p-6">
        <AlertDialog
          abierto
          titulo={noExiste ? t("noExisteTitulo") : tc("volver")}
          descripcion={noExiste ? t("noExisteTexto") : tc("sinDatos")}
          onCerrar={() => router.push("/")}
        >
          <Button variante="blanco" onClick={() => router.push("/")}>{tc("volver")}</Button>
          {noExiste && <Button variante="azul" onClick={() => router.push("/hitos")}>{tc("verListaHitos")}</Button>}
        </AlertDialog>
      </div>
    );
  }

  const { ficha, desdeCache } = estado;

  return (
    <article className="min-h-dvh bg-casablanca-bg pb-32 pt-[env(safe-area-inset-top)]">
      <div className="relative h-[253px]">
        <Imagen src={ficha.imagenUrl} className="h-full w-full" />
        <Button variante="blanco" onClick={volver} className="absolute left-[19px] top-5 font-bold shadow">
          <ChevronLeft className="size-5" aria-hidden="true" />
          {t("volver")}
        </Button>
        {desdeCache && (
          <span role="status" className="absolute right-4 top-5 rounded-full bg-casablanca-blue px-3 py-1 text-xs font-medium text-white">
            {tc("disponibleSinConexion")}
          </span>
        )}
        <p className="absolute bottom-[19px] left-6 rounded-md border border-casablanca-bg bg-casablanca-bg px-3 py-1.5 text-sm font-medium leading-5 text-casablanca-txt1 shadow-md">
          {t("etiqueta", { orden: ficha.orden, ruta: ficha.ruta.nombre })}
        </p>
      </div>

      <div className="mx-[35px] mt-4 flex flex-col gap-2">
        <h1 className="text-lg font-bold leading-7 text-black">{ficha.nombre}</h1>
        <p className="text-xs text-black">{ficha.descripcion}</p>
      </div>

      {ficha.relato && (
        <div className="mx-[37px] mt-6">
          <ReproductorRelato relato={ficha.relato} />
        </div>
      )}

      <div className="mt-6 flex justify-center">
        <Button tamano="lg" className="w-[219px]" onClick={() => setResultado(marcarCompletado(ficha.id, ficha.ruta.id))}>
          {t("siguiente")}
          <ArrowRight className="size-6" aria-hidden="true" />
        </Button>
      </div>

      {/* Overlay-Hito-recompensa */}
      <AlertDialog
        abierto={resultado !== null}
        titulo={resultado === "duplicado" ? t("duplicadoTitulo") : t("completadoTitulo")}
        descripcion={resultado === "duplicado" ? t("duplicadoTexto") : t("completadoTexto")}
        onCerrar={() => setResultado(null)}
      >
        <Button variante="blanco" onClick={() => setResultado(null)}>{t("volver")}</Button>
        {ficha.siguienteHitoId ? (
          <Button onClick={() => router.push(`/hitos/${ficha.siguienteHitoId}`)}>
            {t("siguiente")}
            <ArrowRight className="size-5" aria-hidden="true" />
          </Button>
        ) : (
          <Button onClick={() => router.push("/album")}>{t("verAlbum")}</Button>
        )}
      </AlertDialog>

    </article>
  );
}
