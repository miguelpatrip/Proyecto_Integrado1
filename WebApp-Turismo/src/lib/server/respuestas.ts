import { NextResponse } from "next/server";

export const json = (status: number, cuerpo: unknown, cache?: string) =>
  NextResponse.json(cuerpo, { status, headers: cache ? { "Cache-Control": cache } : undefined });

/** Registra el detalle en el servidor y responde un mensaje genérico (sin datos internos). */
export function errorInterno(e: unknown) {
  console.error("[API turista]", e);
  return NextResponse.json({ error: "Error interno. Intenta nuevamente." }, { status: 500 });
}

export const demasiadas = () =>
  NextResponse.json({ error: "Demasiadas solicitudes. Espera un minuto." }, { status: 429, headers: { "Retry-After": "60" } });
