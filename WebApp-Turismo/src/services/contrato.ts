import type { FichaHito, Idioma, Lugar, Respuesta, RutaResumen, VisitaPendiente } from "@/types/turista";

/**
 * ÚNICO punto de acceso a datos del frontend.
 * Hay dos implementaciones intercambiables: api.mock.ts (datos de ejemplo) y api.http.ts (llama a /api/*).
 */
export interface TuristaApi {
  /** GET /api/rutas */
  listarRutas(idioma: Idioma): Promise<Respuesta<RutaResumen[]>>;
  /** GET /api/hitos */
  listarLugares(idioma: Idioma): Promise<Respuesta<Lugar[]>>;
  /** GET /api/hitos/[id]?lang=es|en · devuelve null si el hito no existe o está inactivo (404) */
  obtenerFicha(id: string, idioma: Idioma): Promise<Respuesta<FichaHito> | null>;
  /** POST /api/visitas · solo para visitas leídas desde la copia local (modo sin conexión) */
  registrarVisita(visita: VisitaPendiente): Promise<void>;
}

export class SinDatosError extends Error {
  constructor() {
    super("Sin conexión y sin copia local");
    this.name = "SinDatosError";
  }
}
