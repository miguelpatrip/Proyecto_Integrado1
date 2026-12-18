"use client";

import "leaflet/dist/leaflet.css";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type * as Leaflet from "leaflet";
import { useLocale, useTranslations } from "next-intl";
import AlertDialog from "@/components/ui/AlertDialog";
import { Button } from "@/components/ui/Button";
import { ArrowLongUpRight, Location, Navigation, SearchCircle } from "@/components/ui/Icons";
import Imagen from "@/components/ui/Imagen";
import { PLAZA_DE_ARMAS, distanciaMetros, enlaceComoLlegar, estadoApertura, formatearDistancia } from "@/lib/geo";
import { turistaApi } from "@/services";
import type { Lugar } from "@/types/turista";
import type { Idioma } from "@/types/turista";

const FILTROS = ["todos", "patrimonio", "vinedos", "gastronomia"] as const;
type Filtro = (typeof FILTROS)[number];
const RAIZ: Record<Exclude<Filtro, "todos">, string> = { patrimonio: "patrimon", vinedos: "vinedo", gastronomia: "gastronom" };
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Marcador azul del wireframe (pin de 27 × 41 px)
const PIN_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="27" height="41" viewBox="0 0 27 41" aria-hidden="true"><path d="M13.5 0C6 0 0 6 0 13.4 0 23 13.5 41 13.5 41S27 23 27 13.4C27 6 21 0 13.5 0z" fill="#3b82f6"/><circle cx="13.5" cy="13.5" r="5.5" fill="#fff"/></svg>';

export default function MapaLugares() {
  const t = useTranslations("lugares");
  const tc = useTranslations("comun");
  const locale = useLocale() as Idioma;
  const rutaParam = useSearchParams().get("ruta");

  const contenedor = useRef<HTMLDivElement>(null);
  const leaflet = useRef<typeof Leaflet | null>(null);
  const mapa = useRef<Leaflet.Map | null>(null);
  const capaPines = useRef<Leaflet.LayerGroup | null>(null);
  const marcadorUsuario = useRef<Leaflet.CircleMarker | null>(null);
  const centradoInicial = useRef(false);

  const [listo, setListo] = useState(false);
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [error, setError] = useState(false);
  const [texto, setTexto] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [usuario, setUsuario] = useState<{ lat: number; lng: number } | null>(null);
  const [sinUbicacion, setSinUbicacion] = useState(false);
  const [seleccionId, setSeleccionId] = useState<string | null>(null);
  const [irAMaps, setIrAMaps] = useState(false);

  // Mapa Leaflet + OpenStreetMap (sin llave de pago)
  useEffect(() => {
    let cancelado = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelado || !contenedor.current) return;
      leaflet.current = L;
      const m = L.map(contenedor.current, { zoomControl: false }).setView([PLAZA_DE_ARMAS.lat, PLAZA_DE_ARMAS.lng], 15);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(m);
      capaPines.current = L.layerGroup().addTo(m);
      mapa.current = m;
      setListo(true);
    })();
    return () => {
      cancelado = true;
      mapa.current?.remove();
      mapa.current = null;
      centradoInicial.current = false;
    };
  }, []);

  useEffect(() => {
    let activo = true;
    turistaApi
      .listarLugares(locale)
      .then((r) => activo && setLugares(r.datos))
      .catch(() => activo && setError(true));
    return () => {
      activo = false;
    };
  }, [locale]);

  // Ubicación voluntaria: solo se usa en el navegador y nunca se envía al servidor
  const pedirUbicacion = useCallback(() => {
    if (!("geolocation" in navigator)) return setSinUbicacion(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setSinUbicacion(false);
        setUsuario({ lat: p.coords.latitude, lng: p.coords.longitude });
      },
      () => setSinUbicacion(true),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }, []);
  useEffect(pedirUbicacion, [pedirUbicacion]);

  const filtrados = useMemo(() => {
    const q = norm(texto.trim());
    return lugares.filter((l) => {
      const okRuta = !rutaParam || l.rutaId === rutaParam;
      const okCategoria = filtro === "todos" || norm(l.categoria).includes(RAIZ[filtro]);
      const okTexto = !q || norm(`${l.nombre} ${l.rutaNombre}`).includes(q);
      return okRuta && okCategoria && okTexto;
    });
  }, [lugares, texto, filtro, rutaParam]);

  const referencia = usuario ?? PLAZA_DE_ARMAS;
  const ordenados = useMemo(
    () => filtrados.map((l) => ({ l, d: distanciaMetros(referencia, { lat: l.latitud, lng: l.longitud }) })).sort((a, b) => a.d - b.d),
    [filtrados, referencia],
  );
  const elegido = ordenados.find((x) => x.l.id === seleccionId) ?? ordenados[0];
  const apertura = elegido ? estadoApertura(elegido.l.horario) : null;

  // Pines (el seleccionado lleva su etiqueta oscura sobre el marcador)
  useEffect(() => {
    const L = leaflet.current;
    const capa = capaPines.current;
    if (!listo || !L || !capa) return;
    capa.clearLayers();
    for (const { l } of ordenados) {
      const icono = L.divIcon({ className: "", html: PIN_SVG, iconSize: [27, 41], iconAnchor: [13, 41] });
      const pin = L.marker([l.latitud, l.longitud], { icon: icono, title: l.nombre, keyboard: true });
      if (l.id === elegido?.l.id) {
        const etiqueta = document.createElement("span");
        etiqueta.textContent = l.nombre; // textContent: nunca se inyecta HTML que venga de la base de datos
        pin.bindTooltip(etiqueta, { permanent: true, direction: "top", offset: [0, -38], className: "tooltip-casablanca" });
      }
      pin.on("click", () => setSeleccionId(l.id));
      pin.addTo(capa);
    }
  }, [listo, ordenados, elegido?.l.id]);

  // Marcador de la posición del turista
  useEffect(() => {
    const L = leaflet.current;
    if (!listo || !L || !mapa.current || !usuario) return;
    marcadorUsuario.current?.remove();
    marcadorUsuario.current = L.circleMarker([usuario.lat, usuario.lng], {
      radius: 9, color: "#ffffff", weight: 3, fillColor: "#2563eb", fillOpacity: 1,
    }).addTo(mapa.current);
    if (!centradoInicial.current) {
      mapa.current.setView([usuario.lat, usuario.lng], 16);
      centradoInicial.current = true;
    }
  }, [listo, usuario]);

  function centrarEnMi() {
    if (usuario && mapa.current) mapa.current.setView([usuario.lat, usuario.lng], 16);
    else pedirUbicacion();
  }

  const chip = (activo: boolean) =>
    `shrink-0 rounded-full px-3 py-1.5 text-xs leading-[18px] ${
      activo
        ? "bg-casablanca-blue font-semibold text-white shadow-[0_3px_5px_rgba(15,44,89,0.28)]"
        : "border-[1.25px] border-[#cbd5e1] bg-white font-medium text-casablanca-txt1"
    }`;

  return (
    <div className="min-h-dvh bg-white pb-24">
      <div className="flex flex-col gap-4 px-[22px] pt-[calc(1.5rem+env(safe-area-inset-top))]">
        <h1 className="text-lg font-bold leading-7 text-black">{t("titulo")}</h1>

        <label className="flex items-center gap-1.5 rounded-md border border-casablanca-blue bg-casablanca-bg px-[13px] py-3">
          <SearchCircle className="size-6 shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={t("buscar")}
            aria-label={t("buscar")}
            className="w-full bg-transparent text-xs text-casablanca-txt2 placeholder:text-casablanca-txt2 focus:outline-none"
          />
        </label>

        <div role="group" aria-label={t("filtros")} className="flex gap-2 overflow-x-auto pb-0.5">
          {FILTROS.map((f) => (
            <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)} className={chip(filtro === f)}>
              {t(f)}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mt-4 h-[344px] overflow-hidden border-y border-casablanca-green">
        <div ref={contenedor} role="region" aria-label={t("mapa")} className="absolute inset-0" />
        <button
          type="button"
          onClick={centrarEnMi}
          aria-label={t("miUbicacion")}
          className="absolute bottom-[20px] right-[26px] z-[1000] grid size-12 place-items-center rounded-full bg-white shadow-xl"
        >
          <Location className="size-6" aria-hidden="true" />
        </button>
      </div>

      {sinUbicacion && <p className="px-6 pt-3 text-xs text-casablanca-txt2">{t("sinUbicacion")}</p>}
      {error && <p role="alert" className="px-6 pt-3">{tc("sinDatos")}</p>}

      {elegido ? (
        <section aria-live="polite" className="border border-[#e2e8f0] bg-white shadow-[0_1px_1px_rgba(0,0,0,0.05)]">
          <div className="flex flex-col gap-2 p-6 pb-4">
            <div className="flex gap-4">
              <Imagen src={elegido.l.imagenUrl} className="size-[84px] shrink-0 rounded-xl" />
              <h2 className="text-lg font-bold leading-7 text-black">{elegido.l.nombre}</h2>
            </div>
            <div className="text-sm leading-5 text-muted">
              {apertura && (
                <p className={apertura.abierto ? "text-casablanca-green-dark" : "text-casablanca-red"}>
                  {apertura.abierto ? t("abierto") : t("cerrado")}
                </p>
              )}
              <p>{t(usuario ? "distancia" : "distanciaPlaza", { distancia: formatearDistancia(elegido.d) })}</p>
              {apertura && (
                <p className="text-casablanca-red">
                  {apertura.abierto ? t("cierraA", { hora: apertura.cierra }) : t("abreA", { hora: apertura.abre })}
                </p>
              )}
            </div>
          </div>
          <div className="flex justify-end px-6 pb-6">
            <Button variante="verde" tamano="sm" onClick={() => setIrAMaps(true)}>
              {t("comoLlegar")}
              <Navigation className="size-5" aria-hidden="true" />
            </Button>
          </div>
        </section>
      ) : (
        !error && lugares.length > 0 && <p className="px-6 pt-3">{t("sinResultados")}</p>
      )}

      {/* Overlay-Map-redirigir */}
      <AlertDialog abierto={irAMaps} titulo={t("saldrasTitulo")} descripcion={t("saldrasTexto")} onCerrar={() => setIrAMaps(false)}>
        <Button variante="blanco" onClick={() => setIrAMaps(false)}>{tc("volver")}</Button>
        <Button
          variante="azul"
          onClick={() => {
            if (elegido) window.location.href = enlaceComoLlegar(elegido.l.latitud, elegido.l.longitud);
            setIrAMaps(false);
          }}
        >
          {t("abrirMaps")}
          <ArrowLongUpRight className="size-5" aria-hidden="true" />
        </Button>
      </AlertDialog>
    </div>
  );
}
