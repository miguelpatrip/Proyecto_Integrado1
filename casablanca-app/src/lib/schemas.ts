import { z } from "zod";

/** Mensajes de error en español para todo el formulario. */
z.config({
  customError: (iss) => {
    switch (iss.code) {
      case "invalid_value":
        return "Selecciona una opción de la lista";
      case "invalid_type":
        if (iss.input === undefined || iss.input === null || iss.input === "") return "Este campo es obligatorio";
        return iss.expected === "number" ? "Debe ser un número" : "Valor no válido";
      case "too_small":
        return iss.origin === "string" ? `Debe tener al menos ${iss.minimum} caracteres` : `Debe ser mayor o igual a ${iss.minimum}`;
      case "too_big":
        return iss.origin === "string" ? `Debe tener como máximo ${iss.maximum} caracteres` : `Debe ser menor o igual a ${iss.maximum}`;
      case "unrecognized_keys":
        return "Campo no permitido";
      default:
        return undefined;
    }
  },
});
import { validarRut, limpiarRut } from "./rut";
import {
  RANGOS_ETARIOS, SEXOS, MOTIVACIONES, TRAMOS_GASTO, TIPOS_ESTABLECIMIENTO, PAISES, REGIONES_CHILE, claves,
} from "./catalogos";

/**
 * Validación de entradas con zod.
 * .strict() rechaza cualquier campo que no esté en la lista blanca
 * (por ejemplo "nombreTurista" o "rut_turista"): así nunca entra un dato personal.
 */

const rutaSegura = z
  .string()
  .max(300)
  .regex(/^(\/[\w\-./]+|https:\/\/[\w\-./%]+)$/, "Debe ser una ruta /carpeta/archivo o una URL https");

export const loginSchema = z
  .object({
    correo: z.string().trim().toLowerCase().max(120).pipe(z.email("Correo no válido")),
    contrasena: z.string().min(1, "Ingresa tu contraseña").max(72),
  })
  .strict();

export const fichaSchema = z
  .object({
    pais_origen: z.enum(PAISES),
    region_comuna: z.enum(REGIONES_CHILE).nullable().optional(),
    rango_etario: z.enum(claves(RANGOS_ETARIOS)),
    sexo: z.enum(claves(SEXOS)).nullable().optional(),
    motivacion: z.enum(claves(MOTIVACIONES)),
    primera_visita: z.boolean(),
    intencion_regreso: z.boolean().nullable().optional(),
    dias_estadia: z.number().int().min(0).max(60),
    tramo_gasto: z.enum(claves(TRAMOS_GASTO)),
    consentimiento: z.literal(true, { error: "Sin el consentimiento del visitante no se puede guardar la ficha" }),
  })
  .strict()
  .refine((f) => f.pais_origen === "Chile" || !f.region_comuna, {
    message: "La región solo se informa para visitantes de Chile",
    path: ["region_comuna"],
  });

export const visitaSchema = z
  .object({
    codigo_qr: z.string().regex(/^QR-[A-Z0-9-]{2,60}$/, "Código QR no válido"),
    idioma: z.enum(["es", "en"]),
    modo_offline: z.boolean().default(false),
    fecha_hora: z.iso.datetime({ offset: true }).optional(),
    navegador: z.string().max(60).optional(),
  })
  .strict();

export const hitoSchema = z
  .object({
    ruta_id: z.uuid(),
    nombre: z.string().trim().min(3).max(100),
    descripcion: z.string().trim().min(10).max(2000),
    latitud: z.number().min(-90).max(90),
    longitud: z.number().min(-180).max(180),
    imagen_url: rutaSegura,
    audio_url: rutaSegura.nullable().optional(),
    transcripcion: z.string().trim().max(5000).nullable().optional(),
  })
  .strict()
  .refine((h) => !h.audio_url || (h.transcripcion && h.transcripcion.length > 0), {
    message: "Si el hito tiene audio, la transcripción es obligatoria (accesibilidad)",
    path: ["transcripcion"],
  });

export const prestadorSchema = z
  .object({
    rut: z
      .string()
      .transform(limpiarRut)
      .refine(validarRut, "RUT no válido (falla el dígito verificador, módulo 11)"),
    razon_social: z.string().trim().min(3).max(120),
    tipo: z.enum(claves(TIPOS_ESTABLECIMIENTO)),
    localidad: z.string().trim().min(2).max(60),
    nombre: z.string().trim().min(3).max(80),
    correo: z.string().trim().toLowerCase().max(120).pipe(z.email("Correo no válido")),
    contrasena: z
      .string()
      .min(10, "La contraseña debe tener al menos 10 caracteres")
      .max(72)
      .regex(/[A-Z]/, "Debe incluir una mayúscula")
      .regex(/[0-9]/, "Debe incluir un número"),
    telefono: z
      .string()
      .regex(/^\+?\d{8,12}$/, "Teléfono no válido")
      .optional()
      .or(z.literal("").transform(() => undefined)),
  })
  .strict();

export type FichaEntrada = z.infer<typeof fichaSchema>;
export type VisitaEntrada = z.infer<typeof visitaSchema>;
export type HitoEntrada = z.infer<typeof hitoSchema>;
export type PrestadorEntrada = z.infer<typeof prestadorSchema>;

/** Convierte los errores de zod en un objeto { campo: "mensaje" } para mostrar en pantalla. */
export function erroresDeZod(error: z.ZodError): Record<string, string> {
  const salida: Record<string, string> = {};
  for (const issue of error.issues) {
    const campo = issue.path.join(".") || "general";
    if (!salida[campo]) salida[campo] = issue.code === "unrecognized_keys" ? "Campo no permitido" : issue.message;
  }
  return salida;
}
