"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import AlertDialog from "@/components/ui/AlertDialog";
import { Button } from "@/components/ui/Button";
import { XSolid } from "@/components/ui/Icons";
import { extraerIdHito } from "@/lib/qr";

type Estado = "iniciando" | "escaneando" | "sin-permiso" | "invalido";

export default function EscanerQR() {
  const t = useTranslations("escaner");
  const tc = useTranslations("comun");
  const router = useRouter();
  const [estado, setEstado] = useState<Estado>("iniciando");

  useEffect(() => {
    let activo = true;
    let escaner: import("html5-qrcode").Html5Qrcode | null = null;

    (async () => {
      // Carga diferida: la librería solo se descarga al abrir el escáner
      const { Html5Qrcode } = await import("html5-qrcode");
      if (!activo) return;
      escaner = new Html5Qrcode("lector-qr");
      try {
        await escaner.start(
          { facingMode: "environment" }, // el permiso de cámara se pide solo en este momento
          { fps: 10, qrbox: { width: 242, height: 245 } },
          (texto) => {
            const id = extraerIdHito(texto, window.location.host);
            if (id) router.push(`/hitos/${id}`);
            else setEstado("invalido");
          },
          () => {},
        );
        if (activo) setEstado((e) => (e === "iniciando" ? "escaneando" : e));
      } catch {
        if (activo) setEstado("sin-permiso");
      }
    })();

    return () => {
      activo = false;
      if (escaner?.isScanning) escaner.stop().then(() => escaner?.clear()).catch(() => {});
    };
  }, [router]);

  return (
    <div className="fixed inset-0 z-50 bg-ink text-white">
      {/* Cámara a pantalla completa */}
      <div id="lector-qr" className="absolute inset-0" />

      {/* Marco guía con el resto de la pantalla oscurecida («Linea QR» + «Subtract» de Figma) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[245px] w-[242px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-casablanca-bg shadow-[0_0_0_9999px_rgba(2,6,24,0.55)]"
      />

      <Link
        href="/"
        aria-label={t("cerrar")}
        className="absolute left-[23px] top-[calc(17px+env(safe-area-inset-top))] grid size-12 place-items-center rounded-full bg-white text-casablanca-txt1"
      >
        <XSolid className="size-6" aria-hidden="true" />
      </Link>

      <div className="absolute inset-x-0 top-[calc(178px+env(safe-area-inset-top))] flex flex-col items-center gap-4 px-6 text-center">
        <h1 className="text-2xl leading-8">{t("titulo")}</h1>
        <p className="w-[220px] text-base leading-6">{t("subtitulo")}</p>
      </div>

      {estado === "iniciando" && <p role="status" className="absolute inset-x-0 bottom-10 text-center text-sm">{t("iniciando")}</p>}

      <AlertDialog
        abierto={estado === "invalido"}
        titulo={t("noReconocidoTitulo")}
        descripcion={t("noReconocidoTexto")}
        onCerrar={() => setEstado((e) => (e === "invalido" ? "escaneando" : e))}
      >
        <Button variante="blanco" onClick={() => setEstado("escaneando")}>{tc("volver")}</Button>
        <Button variante="azul" onClick={() => router.push("/hitos")}>{tc("verListaHitos")}</Button>
      </AlertDialog>

      <AlertDialog
        abierto={estado === "sin-permiso"}
        titulo={t("sinPermisoTitulo")}
        descripcion={t("sinPermisoTexto")}
        onCerrar={() => router.push("/")}
      >
        <Button variante="azul" onClick={() => router.push("/")}>{tc("volver")}</Button>
      </AlertDialog>
    </div>
  );
}
