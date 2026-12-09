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
  descripcion: string;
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
  narrador: string | null;
};

type RutaFila = {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  distancia_km: number;
  imagen_url: string | null;
  estado: string;
  insignias: { nombre: string; descripcion: string; premio: string; activa: boolean } | { nombre: string; descripcion: string; premio: string; activa: boolean }[] | null;
  puntos_interes: HitoFila[];
};

const CAMPOS_HITO =
  "id, codigo_qr, nombre, descripcion, imagen_url, latitud, longitud, orden, estado, horario_abre, horario_cierra, audio_url, transcripcion, relato_titulo, narrador";

const activos = (hitos: HitoFila[]) => hitos.filter((h) => h.estado === "ACTIVO").sort((a, b) => a.orden - b.orden);

async function rutasActivas(): Promise<RutaFila[]> {
  const { data, error } = await db()
    .from("rutas_turisticas")
    .select(`id, nombre, descripcion, categoria, distancia_km, imagen_url, estado, insignias(nombre, descripcion, premio, activa), puntos_interes(${CAMPOS_HITO})`)
    .eq("estado", "ACTIVO")
    .order("nombre");
  if (error) throw error;
  return (data ?? []) as unknown as RutaFila[];
}

export class TuristaRepository {
  /** GET /api/rutas */
  async listarRutas(): Promise<RutaResumen[]> {
    const rutas = await rutasActivas();
    return rutas.map((r) => {
      const ins = Array.isArray(r.insignias) ? r.insignias[0] : r.insignias;
      return {
        id: r.id,
        nombre: r.nombre,
        descripcion: r.descripcion,
        categoria: nombreCategoria(r.categoria),
        distanciaKm: Number(r.distancia_km),
        imagenUrl: r.imagen_url,
        hitoIds: activos(r.puntos_interes).map((h) => h.codigo_qr),
        premio: ins && ins.activa ? { titulo: ins.premio, descripcion: ins.descripcion } : null,
      };
    });
  }

  /** GET /api/hitos */
  async listarLugares(): Promise<Lugar[]> {
    const rutas = await rutasActivas();
    return rutas.flatMap((r) =>
      activos(r.puntos_interes).map((h) => ({
        id: h.codigo_qr,
        nombre: h.nombre,
        imagenUrl: h.imagen_url,
        latitud: Number(h.latitud),
        longitud: Number(h.longitud),
        rutaId: r.id,
        rutaNombre: r.nombre,
        categoria: nombreCategoria(r.categoria),
        horario: h.horario_abre && h.horario_cierra ? { abre: horaCorta(h.horario_abre)!, cierra: horaCorta(h.horario_cierra)! } : null,
      })),
    );
  }

  /** GET /api/hitos/[id] · null si no existe o está inactivo (o su ruta lo está). */
  async obtenerFicha(codigo: string): Promise<{ ficha: FichaHito; uuid: string } | null> {
    const { data, error } = await db()
      .from("puntos_interes")
      .select(`${CAMPOS_HITO}, ruta:rutas_turisticas(id, nombre, estado, puntos_interes(codigo_qr, orden, estado))`)
      .eq("codigo_qr", codigo)
      .eq("estado", "ACTIVO")
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;

    const h = data as unknown as HitoFila & {
      ruta: { id: string; nombre: string; estado: string; puntos_interes: { codigo_qr: string; orden: number; estado: string }[] } | null;
    };
    if (!h.ruta || h.ruta.estado !== "ACTIVO") return null;

    const hermanos = h.ruta.puntos_interes.filter((p) => p.estado === "ACTIVO").sort((a, b) => a.orden - b.orden);
    const siguiente = hermanos.find((p) => p.orden > h.orden) ?? null;

    return {
      uuid: h.id,
      ficha: {
        id: h.codigo_qr,
        nombre: h.nombre,
        descripcion: h.descripcion,
        imagenUrl: h.imagen_url,
        latitud: Number(h.latitud),
        longitud: Number(h.longitud),
        orden: hermanos.findIndex((p) => p.codigo_qr === h.codigo_qr) + 1,
        ruta: { id: h.ruta.id, nombre: h.ruta.nombre, totalHitos: hermanos.length },
        relato: h.audio_url
          ? { titulo: h.relato_titulo ?? `Audioguía: ${h.nombre}`, narrador: h.narrador, audioUrl: h.audio_url, transcripcion: h.transcripcion }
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
