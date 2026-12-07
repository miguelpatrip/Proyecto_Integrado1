"use client";
import { useEffect, useSyncExternalStore } from "react";
import { registrarVisita } from "@/lib/visitasOffline";

function suscribirConexion(avisar: () => void) {
  window.addEventListener("online", avisar);
  window.addEventListener("offline", avisar);
  return () => {
    window.removeEventListener("online", avisar);
    window.removeEventListener("offline", avisar);
  };
}

/**
 * Al abrir la ficha: guarda el hito en el álbum, registra la visita (o la deja
 * en cola si no hay señal) y descarga la página y el audio para verlos offline.
 */
export default function RegistrarVisita({ codigo, audioUrl }: { codigo: string; audioUrl: string | null }) {
  const enLinea = useSyncExternalStore(suscribirConexion, () => navigator.onLine, () => true);

  useEffect(() => {
    registrarVisita(codigo);
    if ("caches" in window) {
      caches.open("cb-paginas").then((c) => c.add(window.location.pathname)).catch(() => {});
      if (audioUrl) caches.open("cb-media").then((c) => c.add(audioUrl)).catch(() => {});
    }
  }, [codigo, audioUrl]);

  return (
    <div role="status" className="flex flex-wrap gap-2 text-sm">
      <span className="rounded-full bg-green-100 px-3 py-1 font-semibold text-accion-oscuro">✓ Agregado a tu álbum</span>
      {!enLinea && (
        <span className="rounded-full bg-amber-100 px-3 py-1 font-semibold text-amber-800">
          Sin conexión: estás viendo la copia guardada
        </span>
      )}
    </div>
  );
}
