"use client";

import dynamic from "next/dynamic";

// Leaflet usa "window", por eso el mapa se carga solo en el navegador
const MapaTuristico = dynamic(() => import("@/components/MapaTuristico"), {
  ssr: false,
  loading: () => <p className="p-5">Cargando mapa…</p>,
});

export default function Mapa() {
  return (
    <main className="space-y-3 px-5 py-6">
      <h1 className="text-2xl font-bold text-marino">Mapa de hitos</h1>
      <p className="text-sm">Toca un punto para abrir su ficha. Los hitos que ya visitaste aparecen en verde.</p>
      <MapaTuristico />
    </main>
  );
}
