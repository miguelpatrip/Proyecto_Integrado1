"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TIPOS_ESTABLECIMIENTO } from "@/lib/catalogos";
import { validarRut } from "@/lib/rut";

const vacio = { rut: "", razon_social: "", tipo: "", localidad: "", nombre: "", correo: "", contrasena: "", telefono: "" };

function ErrorCampo({ msg }: { msg?: string }) {
  return msg ? <p className="error-campo">{msg}</p> : null;
}

export default function FormPrestador() {
  const router = useRouter();
  const [f, setF] = useState(vacio);
  const [abierto, setAbierto] = useState(false);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [mensaje, setMensaje] = useState<string | null>(null);
  const set = (c: keyof typeof vacio) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [c]: e.target.value });

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje(null);
    // Validación rápida en el navegador; el servidor vuelve a validar todo igual.
    if (!validarRut(f.rut)) {
      setErrores({ rut: "RUT no válido (falla el dígito verificador, módulo 11)" });
      return;
    }
    setErrores({});
    const r = await fetch("/api/prestadores", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const d = await r.json();
    if (!r.ok) {
      setErrores(d.campos ?? {});
      setMensaje(d.error);
      return;
    }
    setMensaje("✓ Prestador creado. Ya puede iniciar sesión con su correo y contraseña.");
    setF(vacio);
    router.refresh();
  };

  const campo = (c: keyof typeof vacio, texto: string, tipo = "text", ph = "") => (
    <div>
      <label className="etiqueta" htmlFor={`p-${c}`}>{texto}</label>
      <input id={`p-${c}`} type={tipo} className="campo" placeholder={ph} value={f[c]} onChange={set(c)} autoComplete={tipo === "password" ? "new-password" : "off"} />
      <ErrorCampo msg={errores[c]} />
    </div>
  );

  if (!abierto) return <button className="btn-accion" onClick={() => setAbierto(true)}>+ Nuevo prestador</button>;

  return (
    <form onSubmit={enviar} className="tarjeta grid gap-4 p-5 md:grid-cols-2" noValidate>
      {campo("rut", "RUT del establecimiento", "text", "76.123.456-0")}
      {campo("razon_social", "Razón social")}
      <div>
        <label className="etiqueta" htmlFor="p-tipo">Tipo</label>
        <select id="p-tipo" className="campo" value={f.tipo} onChange={set("tipo")}>
          <option value="">Selecciona…</option>
          {Object.entries(TIPOS_ESTABLECIMIENTO).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
        <ErrorCampo msg={errores.tipo} />
      </div>
      {campo("localidad", "Localidad", "text", "Lo Orozco")}
      {campo("nombre", "Nombre del encargado")}
      {campo("correo", "Correo de acceso", "email")}
      {campo("contrasena", "Contraseña inicial (mín. 10, una mayúscula y un número)", "password")}
      {campo("telefono", "Teléfono (opcional)", "tel", "+56912345678")}
      {mensaje && <p role="status" className="md:col-span-2 rounded-lg bg-slate-50 p-3 text-sm font-semibold">{mensaje}</p>}
      <div className="flex gap-2 md:col-span-2">
        <button className="btn-accion">Crear prestador</button>
        <button type="button" className="btn-borde" onClick={() => setAbierto(false)}>Cerrar</button>
      </div>
    </form>
  );
}
