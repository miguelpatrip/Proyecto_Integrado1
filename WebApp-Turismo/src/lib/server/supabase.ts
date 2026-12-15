import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Patrón Singleton: una sola conexión a Supabase por proceso del servidor.
 * Usa la SECRET KEY, así que este archivo SOLO se importa desde app/api/* (nunca desde componentes).
 */
class SupabaseClientSingleton {
  private static instancia: SupabaseClient | null = null;
  private constructor() {}

  static getInstance(): SupabaseClient {
    if (!SupabaseClientSingleton.instancia) {
      const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
      const clave = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (!url || !clave) throw new Error("Faltan SUPABASE_URL o SUPABASE_SECRET_KEY en .env.local");
      SupabaseClientSingleton.instancia = createClient(url, clave, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    }
    return SupabaseClientSingleton.instancia;
  }
}

export const db = () => SupabaseClientSingleton.getInstance();
