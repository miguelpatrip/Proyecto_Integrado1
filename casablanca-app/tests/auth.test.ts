import { describe, expect, it } from "vitest";
import { SignJWT } from "jose";
import { firmarToken, verificarToken, MAX_SESION_SEG } from "@/lib/auth";

const base = { sub: "11111111-1111-1111-1111-111111111111", rol: "PRESTADOR" as const, est: null, nombre: "Prueba" };

describe("PU-03 · Tokens JWT", () => {
  it("firma y verifica un token válido", async () => {
    const t = await firmarToken({ ...base, inicio: Math.floor(Date.now() / 1000) });
    const s = await verificarToken(t);
    expect(s?.rol).toBe("PRESTADOR");
    expect((s!.exp ?? 0) - Math.floor(Date.now() / 1000)).toBeLessThanOrEqual(15 * 60);
  });

  it("rechaza un token alterado", async () => {
    const t = await firmarToken({ ...base, inicio: Math.floor(Date.now() / 1000) });
    const [h, p, f] = t.split(".");
    const payload = JSON.parse(Buffer.from(p, "base64url").toString());
    payload.rol = "ADMINISTRADOR"; // intento de escalar privilegios
    const alterado = `${h}.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.${f}`;
    expect(await verificarToken(alterado)).toBeNull();
  });

  it("rechaza un token firmado con otra clave", async () => {
    const falso = await new SignJWT({ rol: "ADMINISTRADOR", inicio: Math.floor(Date.now() / 1000) })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(base.sub)
      .setExpirationTime("15m")
      .sign(new TextEncoder().encode("otra-clave-de-un-atacante-0123456789"));
    expect(await verificarToken(falso)).toBeNull();
  });

  it("rechaza sesiones de más de 8 horas aunque el token sea nuevo", async () => {
    const t = await firmarToken({ ...base, inicio: Math.floor(Date.now() / 1000) - MAX_SESION_SEG - 60 });
    expect(await verificarToken(t)).toBeNull();
  });

  it("rechaza un token vacío", async () => {
    expect(await verificarToken(undefined)).toBeNull();
  });
});
