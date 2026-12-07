import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Patrón Singleton: una sola instancia del cliente de Supabase por proceso.
 * Así las funciones serverless reutilizan la misma conexión en vez de crear
 * una nueva en cada petición.
 *
 * Usa la SECRET KEY, por eso este archivo SOLO se importa desde código de
 * servidor (API y páginas de servidor). Nunca llega al navegador.
 */
class SupabaseClientSingleton {
  private static instancia: SupabaseClient | null = null;

  private constructor() {}

  static getInstance(): SupabaseClient {
    if (!SupabaseClientSingleton.instancia) {
      const url = process.env.SUPABASE_URL;
      const clave = process.env.SUPABASE_SECRET_KEY;
      if (!url || !clave) {
        throw new Error("Faltan las variables SUPABASE_URL o SUPABASE_SECRET_KEY (revisa .env.local)");
      }
      SupabaseClientSingleton.instancia = createClient(url, clave, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    }
    return SupabaseClientSingleton.instancia;
  }
}

export const db = () => SupabaseClientSingleton.getInstance();
