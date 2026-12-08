"use client";
/* eslint-disable @next/next/no-img-element */
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function FormLogin() {
  const router = useRouter();
  const siguiente = useSearchParams().get("siguiente");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setError(null);
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo, contrasena }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "No se pudo iniciar sesión");
      const destino = siguiente?.startsWith(d.destino) ? siguiente : d.destino;
      router.replace(destino);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="tarjeta w-full max-w-sm space-y-4 p-6" noValidate>
      <div className="text-center">
        <img src="/icons/escudo.png" alt="Escudo de Casablanca" className="mx-auto h-16" />
        <h1 className="mt-2 text-xl font-bold text-marino">Portal de Gestión Turística</h1>
        <p className="text-sm text-slate-500">Prestadores y Oficina de Turismo</p>
      </div>
      <div>
        <label htmlFor="correo" className="etiqueta">Correo</label>
        <input id="correo" type="email" autoComplete="username" required className="campo" value={correo} onChange={(e) => setCorreo(e.target.value)} />
      </div>
      <div>
        <label htmlFor="contrasena" className="etiqueta">Contraseña</label>
        <input id="contrasena" type="password" autoComplete="current-password" required className="campo" value={contrasena} onChange={(e) => setContrasena(e.target.value)} />
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <button className="btn-marino w-full" disabled={cargando}>{cargando ? "Ingresando…" : "Ingresar"}</button>
      <p className="text-center text-sm"><Link href="/" className="text-marino underline">Volver a la guía turística</Link></p>
    </form>
  );
}

export default function Login() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-marino p-4">
      <Suspense>
        <FormLogin />
      </Suspense>
    </main>
  );
}
