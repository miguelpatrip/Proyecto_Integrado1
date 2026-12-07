import { db } from "@/lib/supabase";
import type { PrestadorEntrada } from "@/lib/schemas";

export interface EstablecimientoConUsuarios {
  id: string;
  rut: string;
  razon_social: string;
  tipo: string;
  localidad: string;
  activo: boolean;
  usuarios: { nombre: string; correo: string; estado: string; ultimo_acceso: string | null }[];
}

export class EstablecimientoRepository {
  async buscarNombre(id: string): Promise<string | null> {
    const { data, error } = await db().from("establecimientos").select("razon_social").eq("id", id).maybeSingle();
    if (error) throw error;
    return data?.razon_social ?? null;
  }

  async listar(): Promise<EstablecimientoConUsuarios[]> {
    const { data, error } = await db()
      .from("establecimientos")
      .select("id, rut, razon_social, tipo, localidad, activo, usuarios(nombre, correo, estado, ultimo_acceso)")
      .order("razon_social");
    if (error) throw error;
    return data as unknown as EstablecimientoConUsuarios[];
  }

  /**
   * Crea el establecimiento y su usuario prestador.
   * Si falla la creación del usuario, se borra el establecimiento recién creado
   * para no dejar datos a medias (acción compensatoria).
   */
  async crearConPrestador(p: PrestadorEntrada, hash: string): Promise<{ establecimientoId: string; usuarioId: string }> {
    const { data: rol, error: eRol } = await db().from("roles").select("id").eq("nombre", "PRESTADOR").single();
    if (eRol) throw eRol;

    const { data: est, error: eEst } = await db()
      .from("establecimientos")
      .insert({ rut: p.rut, razon_social: p.razon_social, tipo: p.tipo, localidad: p.localidad })
      .select("id")
      .single();
    if (eEst) throw eEst;

    const { data: usu, error: eUsu } = await db()
      .from("usuarios")
      .insert({
        rol_id: rol.id,
        establecimiento_id: est.id,
        correo: p.correo,
        hash_contrasena: hash,
        nombre: p.nombre,
        telefono: p.telefono ?? null,
      })
      .select("id")
      .single();
    if (eUsu) {
      await db().from("establecimientos").delete().eq("id", est.id);
      throw eUsu;
    }
    return { establecimientoId: est.id, usuarioId: usu.id };
  }
}
