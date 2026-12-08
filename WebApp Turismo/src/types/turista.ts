/**
 * CONTRATO DE DATOS entre el frontend y el backend.
 * El integrante de backend debe devolver exactamente estas formas desde /api/*
 * (y sus esquemas zod deben cumplir `satisfies z.ZodType<...>` con estos tipos).
 */

export type Idioma = "es" | "en";

/** Tarjeta de «Rutas recomendadas» (Inicio) y progreso por ruta (Álbum). */
export type RutaResumen = {
  id: string;
  nombre: string;
  descripcion: string;
  /** Texto libre del modelo (rutas_turisticas.categoria): «Patrimonio», «Viñedos», «Gastronomía»… */
  categoria: string;
  distanciaKm: number;
  imagenUrl: string | null;
  /** IDs de los hitos ACTIVOS de la ruta, en orden */
  hitoIds: string[];
  /** Premio de la ruta (tabla insignias); null si la ruta no tiene */
  premio: { titulo: string; descripcion: string } | null;
};

/** Marcador del mapa «Lugares» y tarjeta inferior. */
export type Lugar = {
  id: string;
  nombre: string;
  imagenUrl: string | null;
  latitud: number;
  longitud: number;
  rutaId: string;
  rutaNombre: string;
  categoria: string;
  /** Horario del día en formato 24 h «HH:mm»; null si no se conoce */
  horario: { abre: string; cierra: string } | null;
};

/** Pantalla «Hito-info» (GET /api/hitos/[id]). */
export type FichaHito = {
  id: string;
  nombre: string;
  descripcion: string;
  imagenUrl: string | null;
  latitud: number;
  longitud: number;
  /** Posición dentro de la ruta (1, 2, 3…) */
  orden: number;
  ruta: { id: string; nombre: string; totalHitos: number };
  /** Relato en audio; null si el hito no tiene */
  relato: {
    titulo: string;
    narrador: string | null;
    audioUrl: string;
    /** Transcripción accesible (WCAG 1.2.1) */
    transcripcion: string | null;
  } | null;
  /** ID del siguiente hito activo de la misma ruta; null si es el último */
  siguienteHitoId: string | null;
};

/** Visita anónima (POST /api/visitas). Sin datos personales ni IP. */
export type VisitaPendiente = {
  hitoId: string;
  idioma: Idioma;
  modoOffline: boolean;
  /** ISO 8601 */
  fechaHora: string;
};

/** Resultado de una lectura; `desdeCache` = se usó la última copia guardada en el teléfono. */
export type Respuesta<T> = { datos: T; desdeCache: boolean };
