"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MOTIVACIONES, PAISES, RANGOS_ETARIOS, REGIONES_CHILE, SEXOS, TRAMOS_GASTO } from "@/lib/catalogos";

const inicial = {
  pais_origen: "Chile",
  region_comuna: "",
  rango_etario: "",
  sexo: "",
  motivacion: "",
  primera_visita: "",
  intencion_regreso: "",
  dias_estadia: "0",
  tramo_gasto: "",
  consentimiento: false,
};

const opciones = (o: Record<string, string>) =>
  Object.entries(o).map(([v, t]) => <option key={v} value={v}>{t}</option>);

function ErrorCampo({ msg }: { msg?: string }) {
  return msg ? <p className="error-campo">{msg}</p> : null;
}

export default function FormFicha() {
  const router = useRouter();
  const [f, setF] = useState(inicial);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [enviando, setEnviando] = useState(false);

  const set = (campo: keyof typeof inicial) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF({ ...f, [campo]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setMensaje(null);
    setErrores({});
    const cuerpo = {
      pais_origen: f.pais_origen,
      region_comuna: f.pais_origen === "Chile" && f.region_comuna ? f.region_comuna : null,
      rango_etario: f.rango_etario,
      sexo: f.sexo || null,
      motivacion: f.motivacion,
      primera_visita: f.primera_visita === "" ? null : f.primera_visita === "si",
      intencion_regreso: f.intencion_regreso === "" ? null : f.intencion_regreso === "si",
      dias_estadia: Number(f.dias_estadia),
      tramo_gasto: f.tramo_gasto,
      consentimiento: f.consentimiento,
    };
    try {
      const r = await fetch("/api/fichas", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) });
      const d = await r.json();
      if (r.status === 401) {
        router.push("/login");
        return;
      }
      if (!r.ok) {
        setErrores(d.campos ?? {});
        setMensaje({ tipo: "error", texto: d.error ?? "No se pudo guardar" });
        return;
      }
      setMensaje({ tipo: "ok", texto: `✓ Ficha guardada. Llevas ${d.registradasHoy} registro(s) hoy.` });
      setF(inicial);
    } catch {
      setMensaje({ tipo: "error", texto: "Sin conexión. Intenta nuevamente." });
    } finally {
      setEnviando(false);
    }
  };


  return (
    <form onSubmit={enviar} className="tarjeta grid gap-4 p-5 sm:grid-cols-2" noValidate>
      <div>
        <label htmlFor="pais" className="etiqueta">País de origen *</label>
        <select id="pais" className="campo" value={f.pais_origen} onChange={set("pais_origen")}>
          {PAISES.map((p) => <option key={p}>{p}</option>)}
        </select>
        <ErrorCampo msg={errores.pais_origen} />
      </div>
      <div>
        <label htmlFor="region" className="etiqueta">Región (solo Chile)</label>
        <select id="region" className="campo" value={f.region_comuna} onChange={set("region_comuna")} disabled={f.pais_origen !== "Chile"}>
          <option value="">— Sin informar —</option>
          {REGIONES_CHILE.map((r) => <option key={r}>{r}</option>)}
        </select>
        <ErrorCampo msg={errores.region_comuna} />
      </div>
      <div>
        <label htmlFor="rango" className="etiqueta">Rango de edad *</label>
        <select id="rango" className="campo" value={f.rango_etario} onChange={set("rango_etario")}>
          <option value="">Selecciona…</option>
          {opciones(RANGOS_ETARIOS)}
        </select>
        <ErrorCampo msg={errores.rango_etario} />
      </div>
      <div>
        <label htmlFor="sexo" className="etiqueta">Sexo (voluntario)</label>
        <select id="sexo" className="campo" value={f.sexo} onChange={set("sexo")}>
          <option value="">— Sin informar —</option>
          {opciones(SEXOS)}
        </select>
      </div>
      <div>
        <label htmlFor="motivacion" className="etiqueta">Motivo de la visita *</label>
        <select id="motivacion" className="campo" value={f.motivacion} onChange={set("motivacion")}>
          <option value="">Selecciona…</option>
          {opciones(MOTIVACIONES)}
        </select>
        <ErrorCampo msg={errores.motivacion} />
      </div>
      <div>
        <label htmlFor="gasto" className="etiqueta">Gasto estimado por persona *</label>
        <select id="gasto" className="campo" value={f.tramo_gasto} onChange={set("tramo_gasto")}>
          <option value="">Selecciona…</option>
          {opciones(TRAMOS_GASTO)}
        </select>
        <ErrorCampo msg={errores.tramo_gasto} />
      </div>
      <div>
        <label htmlFor="primera" className="etiqueta">¿Primera visita a Casablanca? *</label>
        <select id="primera" className="campo" value={f.primera_visita} onChange={set("primera_visita")}>
          <option value="">Selecciona…</option>
          <option value="si">Sí</option>
          <option value="no">No</option>
        </select>
        <ErrorCampo msg={errores.primera_visita} />
      </div>
      <div>
        <label htmlFor="regreso" className="etiqueta">¿Piensa volver? (voluntario)</label>
        <select id="regreso" className="campo" value={f.intencion_regreso} onChange={set("intencion_regreso")}>
          <option value="">— Sin informar —</option>
          <option value="si">Sí</option>
          <option value="no">No</option>
        </select>
      </div>
      <div>
        <label htmlFor="dias" className="etiqueta">Días de estadía * (0 = solo por el día)</label>
        <input id="dias" type="number" min={0} max={60} className="campo" value={f.dias_estadia} onChange={set("dias_estadia")} />
        <ErrorCampo msg={errores.dias_estadia} />
      </div>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
          <input type="checkbox" className="mt-1 h-5 w-5" checked={f.consentimiento} onChange={set("consentimiento")} />
          <span className="text-sm">
            <strong>El visitante aceptó</strong> que sus respuestas anónimas se usen con fines estadísticos por la Municipalidad de Casablanca. *
          </span>
        </label>
        <ErrorCampo msg={errores.consentimiento} />
      </div>
      {mensaje && (
        <p role={mensaje.tipo === "error" ? "alert" : "status"} className={`sm:col-span-2 rounded-lg p-3 text-sm font-semibold ${mensaje.tipo === "ok" ? "bg-green-50 text-accion-oscuro" : "bg-red-50 text-red-800"}`}>
          {mensaje.texto}
        </p>
      )}
      <button className="btn-accion sm:col-span-2" disabled={enviando}>{enviando ? "Guardando…" : "Guardar ficha"}</button>
    </form>
  );
}
