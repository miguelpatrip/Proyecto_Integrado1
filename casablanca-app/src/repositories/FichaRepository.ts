import { db } from "@/lib/supabase";
import type { FichaEntrada } from "@/lib/schemas";

export class FichaRepository {
  async crear(ficha: FichaEntrada, establecimientoId: string): Promise<string> {
    const { data, error } = await db()
      .from("fichas_demograficas")
      .insert({
        ...ficha,
        region_comuna: ficha.region_comuna ?? null,
        sexo: ficha.sexo ?? null,
        intencion_regreso: ficha.intencion_regreso ?? null,
        establecimiento_id: establecimientoId,
      })
      .select("id")
      .single();
    if (error) throw error;
    return data.id as string;
  }

  async contarHoyPorEstablecimiento(establecimientoId: string): Promise<number> {
    const hoy = new Date().toISOString().slice(0, 10);
    const { count, error } = await db()
      .from("fichas_demograficas")
      .select("id", { count: "exact", head: true })
      .eq("establecimiento_id", establecimientoId)
      .eq("fecha_registro", hoy);
    if (error) throw error;
    return count ?? 0;
  }
}
