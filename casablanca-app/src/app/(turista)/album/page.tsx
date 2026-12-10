"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import Link from "next/link";
import { hitosVisitados } from "@/lib/visitasOffline";

interface RutaAlbum {
  id: string;
  nombre: string;
  insignia: { nombre: string; descripcion: string; premio: string; icono_url: string } | null;
  hitos: { id: string; nombre: string; codigo_qr: string }[];
}

/** Gamificación: el progreso se guarda solo en el celular del turista (sin cuenta ni datos personales). */
export default function Album() {
  const [rutas, setRutas] = useState<RutaAlbum[] | null>(null);
  const [visitados, setVisitados] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/hitos")
      .then((r) => r.json())
      .then((d) => {
        setVisitados(hitosVisitados());
        setRutas(d.rutas);
      })
      .catch(() => setRutas([]));
  }, []);

  return (
    <main className="space-y-5 px-5 py-6">
      <h1 className="text-2xl font-bold text-marino">Mi álbum</h1>
      <p className="text-sm">Completa todos los hitos de una ruta para ganar su insignia.</p>
      {rutas === null && <p>Cargando…</p>}
      {rutas?.map((r) => {
        const hechos = r.hitos.filter((h) => visitados.includes(h.codigo_qr)).length;
        const total = r.hitos.length || 1;
        const completa = hechos === r.hitos.length && r.hitos.length > 0;
        return (
          <section key={r.id} className="tarjeta space-y-3 p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-marino">{r.nombre}</h2>
              <span className="text-sm font-semibold">{hechos}/{r.hitos.length}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={hechos} aria-valuemin={0} aria-valuemax={r.hitos.length} aria-label={`Progreso en ${r.nombre}`}>
              <div className="h-full bg-accion" style={{ width: `${(hechos / total) * 100}%` }} />
            </div>
            <ul className="flex flex-wrap gap-2 text-sm">
              {r.hitos.map((h) => (
                <li key={h.id}>
                  <Link href={`/hito/${h.codigo_qr}`} className={`rounded-full px-3 py-1 ${visitados.includes(h.codigo_qr) ? "bg-green-100 text-accion-oscuro" : "bg-slate-100 text-slate-600"}`}>
                    {visitados.includes(h.codigo_qr) ? "✓ " : ""}{h.nombre}
                  </Link>
                </li>
              ))}
            </ul>
            {r.insignia && (
              <div className={`flex items-center gap-3 rounded-xl p-3 ${completa ? "bg-amber-50 ring-2 ring-amber-400" : "bg-slate-50 opacity-70"}`}>
                <img src={r.insignia.icono_url} alt="" className={`h-12 w-12 ${completa ? "" : "grayscale"}`} />
                <div>
                  <p className="font-bold text-marino">{completa ? "🏅 " : "🔒 "}{r.insignia.nombre}</p>
                  <p className="text-sm">{completa ? `Premio: ${r.insignia.premio}` : r.insignia.descripcion}</p>
                </div>
              </div>
            )}
          </section>
        );
      })}
    </main>
  );
}
