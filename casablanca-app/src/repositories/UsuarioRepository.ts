import { db } from "@/lib/supabase";
import type { UsuarioConRol } from "./tipos";

export class UsuarioRepository {
  async buscarPorCorreo(correo: string): Promise<UsuarioConRol | null> {
    const { data, error } = await db()
      .from("usuarios")
      .select("id, correo, hash_contrasena, nombre, estado, establecimiento_id, roles(nombre)")
      .eq("correo", correo)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const roles = data.roles as unknown as { nombre: UsuarioConRol["rol"] } | { nombre: UsuarioConRol["rol"] }[];
    const rol = Array.isArray(roles) ? roles[0]?.nombre : roles?.nombre;
    const { roles: _r, ...resto } = data;
    return { ...(resto as Omit<UsuarioConRol, "rol">), rol };
  }

  async registrarAcceso(id: string): Promise<void> {
    const { error } = await db().from("usuarios").update({ ultimo_acceso: new Date().toISOString() }).eq("id", id);
    if (error) throw error;
  }
}
