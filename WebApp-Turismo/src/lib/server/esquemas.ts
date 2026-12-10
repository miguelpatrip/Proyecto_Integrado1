import { z } from "zod";
import type { FichaHito, Idioma, Lugar, RutaResumen, VisitaPendiente } from "@/types/turista";

/**
 * Esquemas zod del CONTRATO (src/types/turista.ts).
 * `satisfies z.ZodType<...>` hace que TypeScript avise si el esquema y el tipo
 * del frontend dejan de coincidir. Se usan para validar lo que ENTRA (visitas)
 * y también lo que SALE de la API (para no romper el frontend).
 */

export const idHitoSchema = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);

export const idiomaSchema = z.enum(["es", "en"]) satisfies z.ZodType<Idioma>;

const hora = z.string().regex(/^\d{2}:\d{2}$/);

export const rutaResumenSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  descripcion: z.string(),
  categoria: z.string(),
  distanciaKm: z.number(),
  imagenUrl: z.string().nullable(),
  hitoIds: z.array(z.string()),
  premio: z.object({ titulo: z.string(), descripcion: z.string() }).nullable(),
}) satisfies z.ZodType<RutaResumen>;

export const lugarSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  imagenUrl: z.string().nullable(),
  latitud: z.number(),
  longitud: z.number(),
  rutaId: z.string(),
  rutaNombre: z.string(),
  categoria: z.string(),
  horario: z.object({ abre: hora, cierra: hora }).nullable(),
}) satisfies z.ZodType<Lugar>;

export const fichaHitoSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  descripcion: z.string(),
  imagenUrl: z.string().nullable(),
  latitud: z.number(),
  longitud: z.number(),
  orden: z.number().int(),
  ruta: z.object({ id: z.string(), nombre: z.string(), totalHitos: z.number().int() }),
  relato: z
    .object({
      titulo: z.string(),
      narrador: z.string().nullable(),
      audioUrl: z.string(),
      transcripcion: z.string().nullable(),
    })
    .nullable(),
  siguienteHitoId: z.string().nullable(),
}) satisfies z.ZodType<FichaHito>;

/** Lista blanca estricta: si llega cualquier otro campo (ip, nombre…) se rechaza. */
export const visitaSchema = z
  .object({
    hitoId: idHitoSchema,
    idioma: idiomaSchema,
    modoOffline: z.boolean(),
    fechaHora: z.iso.datetime({ offset: true }),
  })
  .strict() satisfies z.ZodType<VisitaPendiente>;
