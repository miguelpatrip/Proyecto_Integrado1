import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_SESION, verificarToken, type Rol, type Sesion } from "./auth";

/** Para páginas de servidor: obtiene la sesión o redirige al login (segunda barrera, además del middleware). */
export async function sesionRequerida(rol: Rol): Promise<Sesion> {
  const sesion = await verificarToken((await cookies()).get(COOKIE_SESION)?.value);
  if (!sesion || sesion.rol !== rol) redirect("/login");
  return sesion;
}
