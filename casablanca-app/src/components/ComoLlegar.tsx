"use client";

/** Abre Google Maps, pero antes avisa que el turista saldrá de la app. */
export default function ComoLlegar({ lat, lng }: { lat: number; lng: number }) {
  const abrir = () => {
    if (window.confirm("Saldrás de la guía para abrir el mapa de navegación. ¿Continuar?")) {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, "_blank", "noopener,noreferrer");
    }
  };
  return (
    <button type="button" onClick={abrir} className="btn-borde w-full">
      <span aria-hidden>🧭</span> Cómo llegar
    </button>
  );
}
