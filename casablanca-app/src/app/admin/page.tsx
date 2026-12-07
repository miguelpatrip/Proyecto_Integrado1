import { EstadisticaRepository } from "@/repositories/EstadisticaRepository";
import { MOTIVACIONES, RANGOS_ETARIOS } from "@/lib/catalogos";

export const dynamic = "force-dynamic";

const nombreMes = (m: string) =>
  new Date(`${m.slice(0, 7)}-15T12:00:00Z`).toLocaleDateString("es-CL", { month: "long", year: "numeric" });

function Barras({ datos }: { datos: { etiqueta: string; valor: number; extra?: string }[] }) {
  const max = Math.max(1, ...datos.map((d) => d.valor));
  if (!datos.length) return <p className="text-sm text-slate-500">Sin datos que mostrar con estos filtros.</p>;
  return (
    <ul className="space-y-2">
      {datos.map((d) => (
        <li key={d.etiqueta}>
          <div className="flex justify-between text-sm">
            <span className="font-medium">{d.etiqueta}</span>
            <span className="font-semibold text-marino">{d.valor.toLocaleString("es-CL")}{d.extra ? ` · ${d.extra}` : ""}</span>
          </div>
          <div className="h-3 rounded-full bg-slate-100">
            <div className="h-3 rounded-full bg-accion" style={{ width: `${(d.valor / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function sumarPor<T>(filas: T[], clave: (f: T) => string, valor: (f: T) => number) {
  const m = new Map<string, number>();
  filas.forEach((f) => m.set(clave(f), (m.get(clave(f)) ?? 0) + valor(f)));
  return Array.from(m, ([etiqueta, v]) => ({ etiqueta, valor: v })).sort((a, b) => b.valor - a.valor);
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ mes?: string; pais?: string }> }) {
  const sp = await searchParams;
  const mes = /^\d{4}-\d{2}$/.test(sp.mes ?? "") ? sp.mes : undefined;
  const pais = sp.pais || undefined;
  const repo = new EstadisticaRepository();
  const [perfil, visitas, meses] = await Promise.all([repo.perfilVisitantes({ mes, pais }), repo.visitasPorHito({ mes }), repo.mesesDisponibles()]);

  const totalVisitantes = perfil.reduce((s, f) => s + f.total_visitantes, 0);
  const estadia = totalVisitantes ? perfil.reduce((s, f) => s + f.estadia_promedio * f.total_visitantes, 0) / totalVisitantes : 0;
  const totalVisitas = visitas.reduce((s, f) => s + f.visitas, 0);
  const sinConexion = visitas.reduce((s, f) => s + f.sin_conexion, 0);
  const paises = Array.from(new Set(perfil.map((f) => f.pais_origen)));
  const exportar = `/api/exportar?formato=csv${mes ? `&mes=${mes}` : ""}${pais ? `&pais=${encodeURIComponent(pais)}` : ""}`;

  const kpis = [
    { titulo: "Visitantes registrados", valor: totalVisitantes.toLocaleString("es-CL") },
    { titulo: "Estadía promedio", valor: `${estadia.toLocaleString("es-CL", { maximumFractionDigits: 1 })} días` },
    { titulo: "Escaneos de QR", valor: totalVisitas.toLocaleString("es-CL") },
    { titulo: "Escaneos sin señal", valor: totalVisitas ? `${Math.round((sinConexion / totalVisitas) * 100)}%` : "0%" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-marino">Dashboard de visitantes</h1>
          <p className="text-sm text-slate-600">
            🔒 Solo se muestran grupos de <strong>5 o más visitantes</strong> (k-anonimato), para que nadie pueda ser identificado.
          </p>
        </div>
        <form className="flex flex-wrap items-end gap-2" method="get">
          <div>
            <label htmlFor="mes" className="etiqueta">Mes</label>
            <select id="mes" name="mes" defaultValue={mes ?? ""} className="campo">
              <option value="">Todos</option>
              {meses.map((m) => <option key={m} value={m}>{nombreMes(m)}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="pais" className="etiqueta">País</label>
            <select id="pais" name="pais" defaultValue={pais ?? ""} className="campo">
              <option value="">Todos</option>
              {["Chile", "Argentina", "Brasil", "Estados Unidos", "Perú", ...paises].filter((p, i, a) => a.indexOf(p) === i).map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <button className="btn-marino">Filtrar</button>
          <a href={exportar} className="btn-borde">⬇ Exportar Excel (CSV)</a>
        </form>
      </div>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Indicadores principales">
        {kpis.map((k) => (
          <div key={k.titulo} className="tarjeta p-4">
            <p className="text-sm text-slate-500">{k.titulo}</p>
            <p className="text-2xl font-bold text-marino">{k.valor}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="tarjeta p-5">
          <h2 className="mb-3 font-bold text-marino">Procedencia</h2>
          <Barras datos={sumarPor(perfil, (f) => f.pais_origen, (f) => f.total_visitantes)} />
        </section>
        <section className="tarjeta p-5">
          <h2 className="mb-3 font-bold text-marino">Motivo de la visita</h2>
          <Barras datos={sumarPor(perfil, (f) => MOTIVACIONES[f.motivacion as keyof typeof MOTIVACIONES] ?? f.motivacion, (f) => f.total_visitantes)} />
        </section>
        <section className="tarjeta p-5">
          <h2 className="mb-3 font-bold text-marino">Rango de edad</h2>
          <Barras datos={sumarPor(perfil, (f) => RANGOS_ETARIOS[f.rango_etario as keyof typeof RANGOS_ETARIOS] ?? f.rango_etario, (f) => f.total_visitantes)} />
        </section>
        <section className="tarjeta p-5">
          <h2 className="mb-3 font-bold text-marino">Hitos más visitados (escaneos QR)</h2>
          <Barras datos={sumarPor(visitas, (f) => f.hito, (f) => f.visitas)} />
        </section>
      </div>
    </div>
  );
}
