/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { RutaRepository } from "@/repositories/RutaRepository";

export const dynamic = "force-dynamic";

export default async function Inicio() {
  const rutas = await new RutaRepository().listarActivas();

  return (
    <main>
      <header className="bg-marino px-5 pb-8 pt-10 text-white">
        <div className="flex items-center gap-3">
          <img src="/icons/escudo.png" alt="Escudo de Casablanca" className="h-12 w-auto" />
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-300">Municipalidad de Casablanca</p>
            <h1 className="text-2xl font-bold leading-tight">Destino Turístico Conectado</h1>
          </div>
        </div>
        <p className="mt-4 text-slate-200">
          Escanea los códigos QR de los puntos de interés y descubre la historia, el patrimonio y los viñedos de Casablanca.
        </p>
        <Link href="/escanear" className="btn-accion mt-5 w-full text-lg">
          <span aria-hidden>📷</span> Escanear código QR
        </Link>
        <p className="mt-2 text-center text-xs text-slate-300">Sin descargar nada · Sin registrarte · Funciona sin señal</p>
      </header>

      <div className="space-y-8 px-5 py-6">
        {rutas.map((ruta) => (
          <section key={ruta.id} aria-labelledby={`ruta-${ruta.id}`}>
            <h2 id={`ruta-${ruta.id}`} className="text-xl font-bold text-marino">{ruta.nombre}</h2>
            <p className="text-sm text-slate-600">
              {ruta.descripcion} · {Number(ruta.distancia_km).toLocaleString("es-CL")} km · {ruta.hitos.length} hitos
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-3">
              {ruta.hitos.map((h) => (
                <li key={h.id}>
                  <Link href={`/hito/${h.codigo_qr}`} className="tarjeta block overflow-hidden hover:ring-accion">
                    <img src={h.imagen_url} alt="" className="h-28 w-full object-cover" loading="lazy" />
                    <span className="block p-3 text-sm font-semibold text-marino">
                      {h.orden}. {h.nombre}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="pt-4 text-center text-sm">
          <Link href="/login" className="font-semibold text-marino underline">Acceso prestadores y Municipalidad</Link>
        </p>
      </div>
    </main>
  );
}
