import { db } from "@/lib/supabase";

export interface FilaPerfil {
  mes: string;
  pais_origen: string;
  rango_etario: string;
  motivacion: string;
  total_visitantes: number;
  estadia_promedio: number;
}

export interface FilaVisitas {
  mes: string;
  hito: string;
  visitas: number;
  sin_conexion: number;
}

export interface Filtros {
  mes?: string;  // "2026-11"
  pais?: string;
}

/**
 * El dashboard SOLO lee las vistas agregadas.
 * v_perfil_visitantes aplica k-anonimato: grupos con menos de 5 personas no aparecen.
 */
export class EstadisticaRepository {
  async perfilVisitantes(f: Filtros): Promise<FilaPerfil[]> {
    let q = db().from("v_perfil_visitantes").select("*");
    if (f.mes) q = q.eq("mes", `${f.mes}-01`);
    if (f.pais) q = q.eq("pais_origen", f.pais);
    const { data, error } = await q.order("mes", { ascending: false }).order("total_visitantes", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((r) => ({ ...r, total_visitantes: Number(r.total_visitantes), estadia_promedio: Number(r.estadia_promedio) }));
  }

  async visitasPorHito(f: Filtros): Promise<FilaVisitas[]> {
    let q = db().from("v_visitas_por_hito").select("*");
    if (f.mes) q = q.eq("mes", `${f.mes}-01`);
    const { data, error } = await q;
    if (error) throw error;
    return (data ?? []).map((r) => ({ ...r, visitas: Number(r.visitas), sin_conexion: Number(r.sin_conexion) }));
  }

  /** Meses disponibles (para el filtro), sacados de la propia vista. */
  async mesesDisponibles(): Promise<string[]> {
    const { data, error } = await db().from("v_perfil_visitantes").select("mes");
    if (error) throw error;
    return Array.from(new Set((data ?? []).map((r) => String(r.mes).slice(0, 7)))).sort().reverse();
  }
}
