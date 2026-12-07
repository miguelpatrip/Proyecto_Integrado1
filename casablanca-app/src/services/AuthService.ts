import bcrypt from "bcryptjs";
import { firmarToken, inicioPorRol, type Rol } from "@/lib/auth";
import { UsuarioRepository } from "@/repositories/UsuarioRepository";
import { AuditoriaRepository } from "@/repositories/AuditoriaRepository";

export const MAX_INTENTOS = 5;
export const MINUTOS_BLOQUEO = 15;

// Hash falso para comparar cuando el correo no existe: así la respuesta tarda
// lo mismo y un atacante no puede adivinar qué correos están registrados.
const HASH_FALSO = "$2a$12$SG2gFtNaWm9u5CCBBck7jez3Oh0ljsZWV6f7.b5mw/BM4n0sCdFY6";

export type ResultadoLogin =
  | { ok: true; token: string; rol: Rol; destino: string }
  | { ok: false; status: 401 | 423; error: string };

export class AuthService {
  constructor(
    private usuarios = new UsuarioRepository(),
    private auditoria = new AuditoriaRepository(),
  ) {}

  async iniciarSesion(correo: string, contrasena: string): Promise<ResultadoLogin> {
    const generico: ResultadoLogin = { ok: false, status: 401, error: "Correo o contraseña incorrectos" };
    const usuario = await this.usuarios.buscarPorCorreo(correo);

    if (!usuario || usuario.estado !== "ACTIVO") {
      await bcrypt.compare(contrasena, HASH_FALSO);
      return generico;
    }

    // Bloqueo por fuerza bruta: 5 fallos en 15 minutos (contados desde el último acceso correcto)
    const fallidos = await this.contarFallidosVigentes(usuario.id);
    if (fallidos >= MAX_INTENTOS) {
      return { ok: false, status: 423, error: `Cuenta bloqueada por ${MINUTOS_BLOQUEO} minutos por demasiados intentos fallidos` };
    }

    const correcta = await bcrypt.compare(contrasena, usuario.hash_contrasena);
    if (!correcta) {
      await this.auditoria.registrar(usuario.id, "LOGIN_FALLIDO", "usuarios", usuario.id, { intento: fallidos + 1 });
      return generico;
    }

    if (usuario.rol === "PRESTADOR" && !usuario.establecimiento_id) {
      return { ok: false, status: 401, error: "El prestador no tiene un establecimiento asociado" };
    }

    await this.auditoria.registrar(usuario.id, "INICIAR_SESION", "usuarios", usuario.id, null);
    await this.usuarios.registrarAcceso(usuario.id);

    const token = await firmarToken({
      sub: usuario.id,
      rol: usuario.rol,
      est: usuario.establecimiento_id,
      nombre: usuario.nombre,
      inicio: Math.floor(Date.now() / 1000),
    });
    return { ok: true, token, rol: usuario.rol, destino: inicioPorRol(usuario.rol) };
  }

  private async contarFallidosVigentes(usuarioId: string): Promise<number> {
    const fallidos = await this.auditoria.contarFallidosRecientes(usuarioId, MINUTOS_BLOQUEO);
    if (fallidos === 0) return 0;
    const ultimoOk = await this.auditoria.ultimoAccesoCorrecto(usuarioId);
    if (!ultimoOk) return fallidos;
    const minutosDesdeOk = (Date.now() - new Date(ultimoOk).getTime()) / 60_000;
    // Si hubo un acceso correcto dentro de la ventana, solo cuentan los fallos posteriores
    return minutosDesdeOk < MINUTOS_BLOQUEO
      ? await this.auditoria.contarFallidosRecientes(usuarioId, minutosDesdeOk)
      : fallidos;
  }
}
