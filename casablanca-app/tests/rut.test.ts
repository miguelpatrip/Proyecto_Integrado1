import { describe, expect, it } from "vitest";
import { calcularDv, limpiarRut, validarRut } from "@/lib/rut";

describe("PU-01 · Validación de RUT con módulo 11", () => {
  it("acepta RUT válidos (con y sin puntos)", () => {
    expect(validarRut("76123456-0")).toBe(true);
    expect(validarRut("76.123.456-0")).toBe(true);
    expect(validarRut("11.111.111-1")).toBe(true);
  });

  it("acepta dígito verificador K en minúscula o mayúscula", () => {
    const cuerpo = "10000013";
    expect(calcularDv(cuerpo)).toBe("K");
    expect(validarRut(`${cuerpo}-k`)).toBe(true);
  });

  it("rechaza RUT con dígito verificador incorrecto", () => {
    expect(validarRut("76123456-1")).toBe(false);
    expect(validarRut("76.543.210-0")).toBe(false);
  });

  it("rechaza formatos inválidos e intentos de inyección", () => {
    expect(validarRut("")).toBe(false);
    expect(validarRut("abc")).toBe(false);
    expect(validarRut("76123456")).toBe(false);
    expect(validarRut("76123456-0' OR '1'='1")).toBe(false);
  });

  it("limpia puntos y espacios", () => {
    expect(limpiarRut(" 76.123.456-k ")).toBe("76123456-K");
  });
});
