import { db } from "@/lib/supabase";

export type AccionAuditoria = "CREAR" | "ACTUALIZAR" | "DAR_DE_BAJA" | "INICIAR_SESION" | "EXPORTAR" | "LOGIN_FALLIDO";

/** Registro de acciones importantes. El campo detalle es JSONB (datos semiestructurados). */
export class AuditoriaRepository {
  async registrar(
    usuarioId: string,
    accion: AccionAuditoria,
    entidad: string,
    entidadId: string | null = null,
    detalle: Record<string, unknown> | null = null,
  ): Promise<void> {
    const { error } = await db()
      .from("auditoria")
      .insert({ usuario_id: usuarioId, accion, entidad, entidad_id: entidadId, detalle });
    if (error) throw error;
  }

  /** Cuántos intentos fallidos tuvo el usuario en los últimos N minutos. */
  async contarFallidosRecientes(usuarioId: string, minutos: number): Promise<number> {
    const desde = new Date(Date.now() - minutos * 60_000).toISOString();
    const { count, error } = await db()
      .from("auditoria")
      .select("id", { count: "exact", head: true })
      .eq("usuario_id", usuarioId)
      .eq("accion", "LOGIN_FALLIDO")
      .gte("fecha_hora", desde);
    if (error) throw error;
    return count ?? 0;
  }

  /** Fecha del último inicio de sesión correcto (para no contar fallos anteriores a él). */
  async ultimoAccesoCorrecto(usuarioId: string): Promise<string | null> {
    const { data, error } = await db()
      .from("auditoria")
      .select("fecha_hora")
      .eq("usuario_id", usuarioId)
      .eq("accion", "INICIAR_SESION")
      .order("fecha_hora", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data?.fecha_hora ?? null;
  }
}
