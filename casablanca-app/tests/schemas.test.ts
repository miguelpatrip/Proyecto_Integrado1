import { describe, expect, it } from "vitest";
import { fichaSchema, hitoSchema, prestadorSchema, visitaSchema } from "@/lib/schemas";

const fichaValida = {
  pais_origen: "Chile",
  region_comuna: "Región Metropolitana",
  rango_etario: "DE_30_A_44",
  sexo: null,
  motivacion: "ENOTURISMO",
  primera_visita: true,
  intencion_regreso: true,
  dias_estadia: 2,
  tramo_gasto: "DE_50001_A_100000",
  consentimiento: true,
};

describe("PU-02 · Ficha demográfica (lista blanca de campos)", () => {
  it("acepta una ficha válida", () => {
    expect(fichaSchema.safeParse(fichaValida).success).toBe(true);
  });

  it("rechaza campos personales que no están en la lista blanca", () => {
    const r = fichaSchema.safeParse({ ...fichaValida, nombreTurista: "Juan Pérez" });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].code).toBe("unrecognized_keys");
  });

  it("rechaza fichas sin consentimiento", () => {
    expect(fichaSchema.safeParse({ ...fichaValida, consentimiento: false }).success).toBe(false);
  });

  it("rechaza valores fuera de las listas cerradas", () => {
    expect(fichaSchema.safeParse({ ...fichaValida, rango_etario: "<script>" }).success).toBe(false);
    expect(fichaSchema.safeParse({ ...fichaValida, dias_estadia: 99 }).success).toBe(false);
  });

  it("no permite región si el visitante no es de Chile", () => {
    expect(fichaSchema.safeParse({ ...fichaValida, pais_origen: "Brasil" }).success).toBe(false);
    expect(fichaSchema.safeParse({ ...fichaValida, pais_origen: "Brasil", region_comuna: null }).success).toBe(true);
  });
});

describe("Visitas, hitos y prestadores", () => {
  it("visita: solo acepta códigos con formato QR-XXXX y no acepta IP", () => {
    expect(visitaSchema.safeParse({ codigo_qr: "QR-CASCO-01", idioma: "es" }).success).toBe(true);
    expect(visitaSchema.safeParse({ codigo_qr: "../../etc", idioma: "es" }).success).toBe(false);
    expect(visitaSchema.safeParse({ codigo_qr: "QR-CASCO-01", idioma: "es", ip: "1.2.3.4" }).success).toBe(false);
  });

  it("hito: si tiene audio, exige transcripción (accesibilidad)", () => {
    const base = { ruta_id: "3f2b9c1e-8a4d-4f6b-9c2e-1a7d5e0b4c21", nombre: "Hito", descripcion: "Descripción larga", latitud: -33.3, longitud: -71.4, imagen_url: "/hitos/a.jpg" };
    expect(hitoSchema.safeParse(base).success).toBe(true);
    expect(hitoSchema.safeParse({ ...base, audio_url: "/audios/a.mp3" }).success).toBe(false);
    expect(hitoSchema.safeParse({ ...base, imagen_url: "javascript:alert(1)" }).success).toBe(false);
  });

  it("prestador: rechaza RUT inválido y contraseñas débiles", () => {
    const base = { rut: "76.123.456-0", razon_social: "Viña Test", tipo: "VINA", localidad: "Casablanca", nombre: "Encargada", correo: "a@b.cl", contrasena: "Segura12345" };
    expect(prestadorSchema.safeParse(base).success).toBe(true);
    expect(prestadorSchema.safeParse({ ...base, rut: "76.123.456-1" }).success).toBe(false);
    expect(prestadorSchema.safeParse({ ...base, contrasena: "123" }).success).toBe(false);
  });
});
