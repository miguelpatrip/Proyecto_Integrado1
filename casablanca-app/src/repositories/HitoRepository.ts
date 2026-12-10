import { randomBytes } from "crypto";
import { db } from "@/lib/supabase";
import type { HitoEntrada } from "@/lib/schemas";
import type { IRepositorio } from "./IRepositorio";
import type { Hito } from "./tipos";

const CAMPOS = "id, ruta_id, nombre, descripcion, latitud, longitud, imagen_url, audio_url, transcripcion, codigo_qr, orden, estado, ruta:rutas_turisticas(nombre, categoria)";

export class HitoRepository implements IRepositorio<Hito> {
  async buscarPorId(id: string): Promise<Hito | null> {
    const { data, error } = await db().from("puntos_interes").select(CAMPOS).eq("id", id).maybeSingle();
    if (error) throw error;
    return data as unknown as Hito | null;
  }

  /** Para el panel municipal: todos los hitos, activos e inactivos. */
  async listar(): Promise<Hito[]> {
    const { data, error } = await db().from("puntos_interes").select(CAMPOS).order("ruta_id").order("orden");
    if (error) throw error;
    return data as unknown as Hito[];
  }

  /** Lo que ve el turista: solo hitos ACTIVOS. Un hito dado de baja no aparece. */
  async buscarActivoPorCodigo(codigo: string): Promise<Hito | null> {
    const { data, error } = await db()
      .from("puntos_interes")
      .select(CAMPOS)
      .eq("codigo_qr", codigo)
      .eq("estado", "ACTIVO")
      .maybeSingle();
    if (error) throw error;
    return data as unknown as Hito | null;
  }

  async crear(h: HitoEntrada): Promise<Hito> {
    // El orden es el siguiente número dentro de la ruta
    const { data: ultimo, error: e1 } = await db()
      .from("puntos_interes")
      .select("orden")
      .eq("ruta_id", h.ruta_id)
      .order("orden", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (e1) throw e1;
    const orden = (ultimo?.orden ?? 0) + 1;
    const codigo_qr = `QR-${randomBytes(4).toString("hex").toUpperCase()}`;

    const { data, error } = await db()
      .from("puntos_interes")
      .insert({ ...h, audio_url: h.audio_url || null, transcripcion: h.transcripcion || null, orden, codigo_qr })
      .select(CAMPOS)
      .single();
    if (error) throw error;
    return data as unknown as Hito;
  }

  /** Baja lógica: no se borra la fila, se marca INACTIVO para conservar su historial de visitas. */
  async darDeBaja(id: string): Promise<Hito | null> {
    const { data, error } = await db()
      .from("puntos_interes")
      .update({ estado: "INACTIVO", actualizado_en: new Date().toISOString() })
      .eq("id", id)
      .select(CAMPOS)
      .maybeSingle();
    if (error) throw error;
    return data as unknown as Hito | null;
  }

  async reactivar(id: string): Promise<Hito | null> {
    const { data, error } = await db()
      .from("puntos_interes")
      .update({ estado: "ACTIVO", actualizado_en: new Date().toISOString() })
      .eq("id", id)
      .select(CAMPOS)
      .maybeSingle();
    if (error) throw error;
    return data as unknown as Hito | null;
  }
}
