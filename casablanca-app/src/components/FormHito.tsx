"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const vacio = { ruta_id: "", nombre: "", descripcion: "", latitud: "", longitud: "", imagen_url: "/media/hitos/plaza_de_armas.jpg", audio_url: "", transcripcion: "" };

function ErrorCampo({ msg }: { msg?: string }) {
  return msg ? <p className="error-campo">{msg}</p> : null;
}

export default function FormHito({ rutas }: { rutas: { id: string; nombre: string }[] }) {
  const router = useRouter();
  const [f, setF] = useState(vacio);
  const [abierto, setAbierto] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [mensaje, setMensaje] = useState<string | null>(null);

  const set = (c: keyof typeof vacio) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [c]: e.target.value });

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrores({});
    setMensaje(null);
    const r = await fetch("/api/admin/hitos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...f,
        latitud: Number(f.latitud),
        longitud: Number(f.longitud),
        audio_url: f.audio_url || null,
        transcripcion: f.transcripcion || null,
      }),
    });
    const d = await r.json();
    if (!r.ok) {
      setErrores(d.campos ?? {});
      setMensaje(d.error);
      return;
    }
    setMensaje(`✓ Hito creado con el código ${d.hito.codigo_qr}`);
    setF(vacio);
    router.refresh();
  };


  if (!abierto) return <button className="btn-accion" onClick={() => setAbierto(true)}>+ Nuevo hito</button>;

  return (
    <form onSubmit={enviar} className="tarjeta grid gap-4 p-5 md:grid-cols-2" noValidate>
      <div>
        <label className="etiqueta" htmlFor="h-ruta">Ruta</label>
        <select id="h-ruta" className="campo" value={f.ruta_id} onChange={set("ruta_id")}>
          <option value="">Selecciona…</option>
          {rutas.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
        </select>
        <ErrorCampo msg={errores.ruta_id} />
      </div>
      <div>
        <label className="etiqueta" htmlFor="h-nombre">Nombre</label>
        <input id="h-nombre" className="campo" value={f.nombre} onChange={set("nombre")} />
        <ErrorCampo msg={errores.nombre} />
      </div>
      <div className="md:col-span-2">
        <label className="etiqueta" htmlFor="h-desc">Descripción</label>
        <textarea id="h-desc" rows={3} className="campo" value={f.descripcion} onChange={set("descripcion")} />
        <ErrorCampo msg={errores.descripcion} />
      </div>
      <div>
        <label className="etiqueta" htmlFor="h-lat">Latitud</label>
        <input id="h-lat" className="campo" inputMode="decimal" placeholder="-33.3185" value={f.latitud} onChange={set("latitud")} />
        <ErrorCampo msg={errores.latitud} />
      </div>
      <div>
        <label className="etiqueta" htmlFor="h-lng">Longitud</label>
        <input id="h-lng" className="campo" inputMode="decimal" placeholder="-71.4083" value={f.longitud} onChange={set("longitud")} />
        <ErrorCampo msg={errores.longitud} />
      </div>
      <div>
        <label className="etiqueta" htmlFor="h-img">Imagen (ruta o URL https)</label>
        <input id="h-img" className="campo" value={f.imagen_url} onChange={set("imagen_url")} />
        <ErrorCampo msg={errores.imagen_url} />
      </div>
      <div>
        <label className="etiqueta" htmlFor="h-audio">Audio (opcional)</label>
        <input id="h-audio" className="campo" placeholder="/media/audios/archivo.mp3" value={f.audio_url} onChange={set("audio_url")} />
        <ErrorCampo msg={errores.audio_url} />
      </div>
      <div className="md:col-span-2">
        <label className="etiqueta" htmlFor="h-trans">Transcripción del audio (obligatoria si hay audio)</label>
        <textarea id="h-trans" rows={2} className="campo" value={f.transcripcion} onChange={set("transcripcion")} />
        <ErrorCampo msg={errores.transcripcion} />
      </div>
      {mensaje && <p role="status" className="md:col-span-2 rounded-lg bg-slate-50 p-3 text-sm font-semibold">{mensaje}</p>}
      <div className="flex gap-2 md:col-span-2">
        <button className="btn-accion">Guardar hito</button>
        <button type="button" className="btn-borde" onClick={() => setAbierto(false)}>Cerrar</button>
      </div>
    </form>
  );
}
