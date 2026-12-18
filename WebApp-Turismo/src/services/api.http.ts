import { SinDatosError, type TuristaApi } from "./contrato";
import type { FichaHito, Idioma, Lugar, Respuesta, RutaResumen } from "@/types/turista";

const TIMEOUT_MS = 2000; // RNF1: si la API no responde en 2 s se usa la copia local

/** GET con respaldo local. Devuelve null en 404. */
async function leer<T>(url: string, claveCache: string): Promise<Respuesta<T> | null> {
  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: control.signal });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(String(res.status));
    const datos = (await res.json()) as T;
    try {
      localStorage.setItem(claveCache, JSON.stringify(datos));
    } catch {
      /* sin espacio: se sigue sin guardar */
    }
    return { datos, desdeCache: false };
  } catch {
    try {
      const guardado = localStorage.getItem(claveCache);
      if (guardado) return { datos: JSON.parse(guardado) as T, desdeCache: true };
    } catch {
      /* copia ilegible */
    }
    throw new SinDatosError();
  } finally {
    clearTimeout(temporizador);
  }
}

export const apiHttp: TuristaApi = {
  async listarRutas(idioma: Idioma) {
    return (await leer<RutaResumen[]>(`/api/rutas?lang=${idioma}`, `ct:rutas:${idioma}`))!;
  },
  async listarLugares(idioma: Idioma) {
    return (await leer<Lugar[]>(`/api/hitos?lang=${idioma}`, `ct:lugares:${idioma}`))!;
  },
  async obtenerFicha(id, idioma) {
    return leer<FichaHito>(`/api/hitos/${encodeURIComponent(id)}?lang=${idioma}`, `ct:ficha:${idioma}:${id}`);
  },
  async registrarVisita(visita) {
    // Workbox deja la petición en cola (Background Sync) si no hay señal
    await fetch("/api/visitas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(visita),
    }).catch(() => {});
  },
};
