/**
 * Patrón Repository: cada tabla tiene su clase que sabe cómo leer y guardar
 * datos. El resto de la app no escribe SQL ni conoce Supabase: solo usa estos
 * métodos. supabase-js envía todas las consultas parametrizadas (sin concatenar
 * texto), lo que evita la inyección SQL.
 */
export interface IRepositorio<T, ID = string> {
  buscarPorId(id: ID): Promise<T | null>;
  listar(): Promise<T[]>;
}
