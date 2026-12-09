// Plaza de Armas de Casablanca (aprox.): centro por defecto si no hay permiso de ubicación. Ajustar con coordenadas exactas.
export const PLAZA_DE_ARMAS = { lat: -33.3168, lng: -71.4086 };

type Punto = { lat: number; lng: number };

export function distanciaMetros(a: Punto, b: Punto): number {
  const R = 6371000;
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function formatearDistancia(metros: number): string {
  return metros < 1000 ? `${Math.max(10, Math.round(metros / 10) * 10)} m` : `${(metros / 1000).toFixed(1)} km`;
}

/** Enlace profundo hacia la app de mapas del dispositivo. */
export function enlaceComoLlegar(lat: number, lng: number): string {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent)
    ? `https://maps.apple.com/?daddr=${lat},${lng}`
    : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

/** Estado de apertura según el horario del día («HH:mm» en 24 h). */
export function estadoApertura(horario: { abre: string; cierra: string } | null, ahora = new Date()) {
  if (!horario) return null;
  const aMin = (hhmm: string) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  };
  const min = ahora.getHours() * 60 + ahora.getMinutes();
  return { abierto: min >= aMin(horario.abre) && min < aMin(horario.cierra), abre: horario.abre, cierra: horario.cierra };
}

export function formatearTiempo(segundos: number): string {
  if (!Number.isFinite(segundos) || segundos < 0) return "0:00";
  const m = Math.floor(segundos / 60);
  const s = Math.floor(segundos % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
