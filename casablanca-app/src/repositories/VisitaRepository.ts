import { db } from "@/lib/supabase";

export interface NuevaVisita {
  hito_id: string;
  idioma: "es" | "en";
  modo_offline: boolean;
  fecha_hora?: string;
  navegador?: string;
  sincronizado_en?: string | null;
}

/** Visitas del turista: no se guarda IP, nombre ni ningún dato que lo identifique. */
export class VisitaRepository {
  async crear(v: NuevaVisita): Promise<number> {
    const { data, error } = await db().from("visitas_turista").insert(v).select("id").single();
    if (error) throw error;
    return data.id as number;
  }
}
