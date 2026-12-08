"use client";
/**
 * Visitas y álbum del turista, guardados en el propio celular (localStorage).
 * El turista no tiene cuenta: su progreso nunca sale del dispositivo.
 */
const CLAVE_PENDIENTES = "cb-visitas-pendientes";
const CLAVE_ALBUM = "cb-album";

interface VisitaPendiente {
  codigo_qr: string;
  idioma: "es" | "en";
  fecha_hora: string;
}

function leer<T>(clave: string, porDefecto: T): T {
  try {
    return JSON.parse(localStorage.getItem(clave) ?? "") as T;
  } catch {
    return porDefecto;
  }
}

export function idiomaNavegador(): "es" | "en" {
  return navigator.language?.toLowerCase().startsWith("en") ? "en" : "es";
}

export function hitosVisitados(): string[] {
  return leer<string[]>(CLAVE_ALBUM, []);
}

export function marcarEnAlbum(codigo: string) {
  const album = new Set(hitosVisitados());
  album.add(codigo);
  localStorage.setItem(CLAVE_ALBUM, JSON.stringify(Array.from(album)));
}

async function enviar(v: VisitaPendiente, offline: boolean): Promise<boolean> {
  try {
    const r = await fetch("/api/visitas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...v, modo_offline: offline, navegador: navigator.userAgent.slice(0, 60) }),
    });
    return r.ok || r.status === 400 || r.status === 404; // 400/404 no se reintentan
  } catch {
    return false;
  }
}

/** Registra la visita: si no hay señal, queda en cola para enviarse después. */
export async function registrarVisita(codigo: string) {
  marcarEnAlbum(codigo);
  const visita: VisitaPendiente = { codigo_qr: codigo, idioma: idiomaNavegador(), fecha_hora: new Date().toISOString() };
  const enviada = navigator.onLine && (await enviar(visita, false));
  if (!enviada) {
    const cola = leer<VisitaPendiente[]>(CLAVE_PENDIENTES, []);
    cola.push(visita);
    localStorage.setItem(CLAVE_PENDIENTES, JSON.stringify(cola.slice(-50)));
  }
}

export async function sincronizarPendientes() {
  if (!navigator.onLine) return;
  const cola = leer<VisitaPendiente[]>(CLAVE_PENDIENTES, []);
  if (!cola.length) return;
  const quedan: VisitaPendiente[] = [];
  for (const v of cola) if (!(await enviar(v, true))) quedan.push(v);
  localStorage.setItem(CLAVE_PENDIENTES, JSON.stringify(quedan));
}
