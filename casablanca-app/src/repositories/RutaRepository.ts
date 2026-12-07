import { db } from "@/lib/supabase";
import type { IRepositorio } from "./IRepositorio";
import type { Ruta } from "./tipos";

const CAMPOS =
  "id, nombre, descripcion, categoria, distancia_km, estado, insignia:insignias(nombre, descripcion, premio, icono_url), hitos:puntos_interes(id, nombre, codigo_qr, orden, imagen_url, latitud, longitud, estado)";

type RutaCruda = Omit<Ruta, "hitos" | "insignia"> & {
  hitos: (Ruta["hitos"][number] & { estado: string })[];
  insignia: Ruta["insignia"] | Ruta["insignia"][];
};

function normalizar(r: RutaCruda, soloActivos: boolean): Ruta {
  const insignia = Array.isArray(r.insignia) ? r.insignia[0] ?? null : r.insignia;
  const hitos = r.hitos
    .filter((h) => !soloActivos || h.estado === "ACTIVO")
    .sort((a, b) => a.orden - b.orden)
    .map(({ estado: _e, ...h }) => h);
  return { ...r, insignia, hitos };
}

export class RutaRepository implements IRepositorio<Ruta> {
  async buscarPorId(id: string): Promise<Ruta | null> {
    const { data, error } = await db().from("rutas_turisticas").select(CAMPOS).eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? normalizar(data as unknown as RutaCruda, false) : null;
  }

  async listar(): Promise<Ruta[]> {
    const { data, error } = await db().from("rutas_turisticas").select(CAMPOS).order("nombre");
    if (error) throw error;
    return (data as unknown as RutaCruda[]).map((r) => normalizar(r, false));
  }

  /** Rutas activas con sus hitos activos: lo que ve el turista. */
  async listarActivas(): Promise<Ruta[]> {
    const { data, error } = await db()
      .from("rutas_turisticas")
      .select(CAMPOS)
      .eq("estado", "ACTIVO")
      .order("nombre");
    if (error) throw error;
    return (data as unknown as RutaCruda[]).map((r) => normalizar(r, true));
  }
}
