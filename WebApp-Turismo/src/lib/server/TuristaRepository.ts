import { db } from "./supabase";
import { horaCorta, nombreCategoria } from "./categorias";
import type { FichaHito, Idioma, Lugar, RutaResumen } from "@/types/turista";

/**
 * Patrón Repository: único lugar que sabe leer las tablas para la app del turista.
 * El ID público de un hito es su código QR (ej. QR-CASCO-01): es lo que va impreso
 * en el tótem, así no se exponen los UUID internos de la base de datos.
 * supabase-js envía consultas parametrizadas (sin concatenar texto) → sin inyección SQL.
 */

type HitoFila = {
  id: string;
  codigo_qr: string;
  nombre: string;
  nombre_en?: string | null;
  descripcion: string;
  descripcion_en?: string | null;
  imagen_url: string | null;
  latitud: number;
  longitud: number;
  orden: number;
  estado: string;
  horario_abre: string | null;
  horario_cierra: string | null;
  audio_url: string | null;
  transcripcion: string | null;
  relato_titulo: string | null;
  relato_titulo_en?: string | null;
  narrador: string | null;
  narrador_en?: string | null;
  transcripcion_en?: string | null;
};

type RutaFila = {
  id: string;
  nombre: string;
  nombre_en?: string | null;
  descripcion: string;
  descripcion_en?: string | null;
  categoria: string;
  distancia_km: number;
  imagen_url: string | null;
  estado: string;
  insignias:
    | { nombre: string; nombre_en?: string | null; descripcion: string; descripcion_en?: string | null; premio: string; premio_en?: string | null; activa: boolean }
    | { nombre: string; nombre_en?: string | null; descripcion: string; descripcion_en?: string | null; premio: string; premio_en?: string | null; activa: boolean }[]
    | null;
  puntos_interes: HitoFila[];
};

const CAMPOS_HITO =
  "id, codigo_qr, nombre, descripcion, imagen_url, latitud, longitud, orden, estado, horario_abre, horario_cierra, audio_url, transcripcion, relato_titulo, narrador";
const CAMPOS_HITO_EN =
  "id, codigo_qr, nombre, nombre_en, descripcion, descripcion_en, imagen_url, latitud, longitud, orden, estado, horario_abre, horario_cierra, audio_url, transcripcion, transcripcion_en, relato_titulo, relato_titulo_en, narrador, narrador_en";

const NOMBRES_RUTA_EN: Record<string, string> = {
  "Casco Histórico de Casablanca": "Historic District of Casablanca",
  "Casco histórico": "Historic District",
  "Ruta del Vino y Paisaje": "Casablanca Wine and Landscape Route",
  "Ruta Costera Quintay - Tunquén": "Quintay and Tunquén Coastal Route",
  "Ruta Patrimonial Ferroviaria": "Railway Heritage Route",
  "Ruta Religiosa y Tradiciones": "Religious and Traditional Route",
};

const NOMBRES_HITO_EN: Record<string, string> = {
  "Plaza de Armas de Casablanca": "Plaza de Armas of Casablanca",
  "Parroquia Santa Bárbara": "Santa Bárbara Parish",
  "Centro Cultural de Casablanca": "Casablanca Cultural Center",
  "Museo Municipal de Casablanca": "Casablanca Municipal Museum",
  "Municipalidad Casa Blanca": "Casa Blanca City Hall",
  "Caleta de Quintay": "Quintay Cove",
  "Ex Ballenera de Quintay": "Former Quintay Whaling Station",
  "Humedal y Playa de Tunquén": "Tunquén Wetland and Beach",
  "Laguna de Perales": "Perales Lagoon",
  "Playa Chica de Quintay": "Quintay Small Beach",
  "Mirador del Valle de Casablanca": "Casablanca Valley Lookout",
  "Ruta Ecoturismo y Viñedos": "Ecotourism and Vineyards Route",
  "Viña Indómita": "Indómita Winery",
  "Viña Casas del Bosque": "Casas del Bosque Winery",
  "Viña Veramonte": "Veramonte Winery",
  "Viña Emiliana Orgánica": "Emiliana Organic Winery",
  "Ex Estación de Ferrocarriles": "Former Railway Station",
  "Santuario Purísima de Lo Vásquez": "Purísima Lo Vásquez Sanctuary",
  "Valle y Tradiciones de Tapihue": "Tapihue Valley and Traditions",
};

const nombreRuta = (nombre: string, nombreEn: string | null | undefined, ingles: boolean) =>
  ingles ? nombreEn ?? NOMBRES_RUTA_EN[nombre] ?? nombre : nombre;

const nombreHito = (nombre: string, nombreEn: string | null | undefined, ingles: boolean) =>
  ingles ? nombreEn ?? NOMBRES_HITO_EN[nombre] ?? nombre : nombre;

const activos = (hitos: HitoFila[]) => hitos.filter((h) => h.estado === "ACTIVO").sort((a, b) => a.orden - b.orden);

async function rutasActivas(): Promise<RutaFila[]> {
  const consulta = db()
    .from("rutas_turisticas")
    .select(`id, nombre, nombre_en, descripcion, descripcion_en, categoria, distancia_km, imagen_url, estado, insignias(nombre, nombre_en, descripcion, descripcion_en, premio, premio_en, activa), puntos_interes(${CAMPOS_HITO_EN})`)
    .eq("estado", "ACTIVO")
    .order("nombre");
  const localizada = await consulta;
  if (!localizada.error) return (localizada.data ?? []) as unknown as RutaFila[];

  const basica = await db()
    .from("rutas_turisticas")
    .select(`id, nombre, descripcion, categoria, distancia_km, imagen_url, estado, insignias(nombre, descripcion, premio, activa), puntos_interes(${CAMPOS_HITO})`)
    .eq("estado", "ACTIVO")
    .order("nombre");
  if (basica.error) throw basica.error;
  return (basica.data ?? []) as unknown as RutaFila[];
}

export class TuristaRepository {
  /** GET /api/rutas */
  async listarRutas(idioma: Idioma = "es"): Promise<RutaResumen[]> {
    const rutas = await rutasActivas();
    return rutas.map((r) => {
      const ins = Array.isArray(r.insignias) ? r.insignias[0] : r.insignias;
      const ingles = idioma === "en";
      return {
        id: r.id,
        nombre: nombreRuta(r.nombre, r.nombre_en, ingles),
        descripcion: ingles ? r.descripcion_en ?? r.descripcion : r.descripcion,
        categoria: nombreCategoria(r.categoria, idioma),
        distanciaKm: Number(r.distancia_km),
        imagenUrl: r.imagen_url,
        hitoIds: activos(r.puntos_interes).map((h) => h.codigo_qr),
        premio: ins && ins.activa
          ? {
              titulo: ingles ? ins.premio_en ?? ins.premio : ins.premio,
              descripcion: ingles ? ins.descripcion_en ?? ins.descripcion : ins.descripcion,
            }
          : null,
      };
    });
  }

  /** GET /api/hitos */
  async listarLugares(idioma: Idioma = "es"): Promise<Lugar[]> {
    const rutas = await rutasActivas();
    const ingles = idioma === "en";
    return rutas.flatMap((r) =>
      activos(r.puntos_interes).map((h) => ({
        id: h.codigo_qr,
        nombre: nombreHito(h.nombre, h.nombre_en, ingles),
        imagenUrl: h.imagen_url,
        latitud: Number(h.latitud),
        longitud: Number(h.longitud),
        rutaId: r.id,
        rutaNombre: nombreRuta(r.nombre, r.nombre_en, ingles),
        categoria: nombreCategoria(r.categoria, idioma),
        horario: h.horario_abre && h.horario_cierra ? { abre: horaCorta(h.horario_abre)!, cierra: horaCorta(h.horario_cierra)! } : null,
      })),
    );
  }

  /** GET /api/hitos/[id] · null si no existe o está inactivo (o su ruta lo está). */
  async obtenerFicha(codigo: string, idioma: Idioma = "es"): Promise<{ ficha: FichaHito; uuid: string } | null> {
    const inglesa = idioma === "en";
    const camposRuta = inglesa
      ? "id, nombre, nombre_en, estado, puntos_interes(codigo_qr, orden, estado)"
      : "id, nombre, estado, puntos_interes(codigo_qr, orden, estado)";
    let consulta = await db()
      .from("puntos_interes")
      .select(`${CAMPOS_HITO_EN}, ruta:rutas_turisticas(${camposRuta})`)
      .eq("codigo_qr", codigo)
      .eq("estado", "ACTIVO")
      .maybeSingle();
    let data = consulta.data;
    let error = consulta.error;
    if (error) {
      consulta = await db()
        .from("puntos_interes")
        .select(`${CAMPOS_HITO}, ruta:rutas_turisticas(id, nombre, estado, puntos_interes(codigo_qr, orden, estado))`)
        .eq("codigo_qr", codigo)
        .eq("estado", "ACTIVO")
        .maybeSingle();
      data = consulta.data;
      error = consulta.error;
    }
    if (error) throw error;
    if (!data) return null;

    const h = data as unknown as HitoFila & {
      ruta: { id: string; nombre: string; nombre_en?: string | null; estado: string; puntos_interes: { codigo_qr: string; orden: number; estado: string }[] } | null;
    };
    if (!h.ruta || h.ruta.estado !== "ACTIVO") return null;

    const hermanos = h.ruta.puntos_interes.filter((p) => p.estado === "ACTIVO").sort((a, b) => a.orden - b.orden);
    const siguiente = hermanos.find((p) => p.orden > h.orden) ?? null;

    return {
      uuid: h.id,
      ficha: {
        id: h.codigo_qr,
        nombre: nombreHito(h.nombre, h.nombre_en, inglesa),
        descripcion: inglesa ? h.descripcion_en ?? h.descripcion : h.descripcion,
        imagenUrl: h.imagen_url,
        latitud: Number(h.latitud),
        longitud: Number(h.longitud),
        orden: hermanos.findIndex((p) => p.codigo_qr === h.codigo_qr) + 1,
        ruta: { id: h.ruta.id, nombre: nombreRuta(h.ruta.nombre, h.ruta.nombre_en, inglesa), totalHitos: hermanos.length },
        relato: h.audio_url
          ? {
              titulo: inglesa ? h.relato_titulo_en ?? h.relato_titulo ?? `Audioguía: ${h.nombre_en ?? h.nombre}` : h.relato_titulo ?? `Audioguía: ${h.nombre}`,
              narrador: inglesa ? h.narrador_en ?? h.narrador : h.narrador,
              audioUrl: h.audio_url,
              transcripcion: inglesa ? h.transcripcion_en ?? h.transcripcion : h.transcripcion,
            }
          : null,
        siguienteHitoId: siguiente?.codigo_qr ?? null,
      },
    };
  }

  /** Busca el UUID interno de un hito por su código (para registrar visitas offline). */
  async uuidPorCodigo(codigo: string): Promise<string | null> {
    const { data, error } = await db().from("puntos_interes").select("id").eq("codigo_qr", codigo).maybeSingle();
    if (error) throw error;
    return data?.id ?? null;
  }

  /** Inserta una visita anónima: sin IP, sin nombre, sin ningún dato de la persona. */
  async registrarVisita(v: { hitoUuid: string; idioma: Idioma; modoOffline: boolean; fechaHora: Date; navegador: string | null }) {
    const { error } = await db().from("visitas_turista").insert({
      hito_id: v.hitoUuid,
      idioma: v.idioma,
      modo_offline: v.modoOffline,
      fecha_hora: v.fechaHora.toISOString(),
      navegador: v.navegador,
      sincronizado_en: v.modoOffline ? new Date().toISOString() : null,
    });
    if (error) throw error;
  }
}

/** Nombre corto del navegador desde el User-Agent (máx. 60 caracteres, sin versión exacta del sistema). */
export function navegadorCorto(ua: string | null): string | null {
  if (!ua) return null;
  const m = /(Edg|SamsungBrowser|Firefox|CriOS|Chrome|Safari)\/(\d+)/.exec(ua);
  const movil = /Mobile|Android|iPhone/.test(ua) ? " Mobile" : "";
  return m ? `${m[1]}${movil} ${m[2]}`.slice(0, 60) : ua.slice(0, 60);
}
