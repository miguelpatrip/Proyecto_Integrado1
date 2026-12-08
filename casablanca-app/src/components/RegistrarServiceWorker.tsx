"use client";
import { useEffect } from "react";
import { sincronizarPendientes } from "@/lib/visitasOffline";

/** Registra el Service Worker (modo sin conexión) y envía las visitas pendientes al volver la señal. */
export default function RegistrarServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    sincronizarPendientes();
    window.addEventListener("online", sincronizarPendientes);
    return () => window.removeEventListener("online", sincronizarPendientes);
  }, []);
  return null;
}
