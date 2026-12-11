'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPortalPage() {
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPass, setMostrarPass] = useState(false);
  const [error, setError] = useState('');

  const cargarPrestador = () => {
    setError('');
    setCorreo('prestador@casablanca.cl');
    setPassword('Casablanca2026*');
  };

  const cargarAdmin = () => {
    setError('');
    setCorreo('admin@municipalidadcasablanca.cl');
    setPassword('AdminCasablanca2026*');
  };
const handleIniciarSesion = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const emailLimpio = correo.trim().toLowerCase();
    if (!emailLimpio || !password.trim()) {
      setError('Ingresa un correo y contraseña o usa los botones de carga rápida.');
      return;
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo: emailLimpio, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Credenciales inválidas.');
        return;
      }

      localStorage.setItem('casablanca_rol', data.rol === 'ADMINISTRADOR' ? 'ADMIN' : 'PRESTADOR');
      localStorage.setItem('casablanca_usuario', data.correo);

      if (data.rol === 'ADMINISTRADOR') {
        router.push('/admin/panel');
      } else {
        router.push('/prestador/ficha');
      }
    } catch {
      setError('Error de conexión con el servidor.');
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 flex flex-col">
      <header className="bg-[#0b2559] text-white px-6 py-4 shadow">
        <h1 className="text-lg font-bold tracking-wide">
          MUNICIPALIDAD DE CASABLANCA — Destino Turístico Conectado
        </h1>
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-7 space-y-6">
          <div className="bg-[#0b2559] text-white text-center font-bold py-3.5 rounded-xl tracking-wide">
            ACCESO AL PORTAL DE TURISMO
          </div>

          <form onSubmit={handleIniciarSesion} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">
                Correo electrónico *
              </label>
              <input
                type="email"
                required
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="usuario@municipalidadcasablanca.cl"
                className="w-full bg-slate-100 border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-800"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">
                Contraseña *
              </label>
              <div className="flex gap-2">
                <input
                  type={mostrarPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="flex-1 bg-slate-100 border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-800"
                />
                <button
                  type="button"
                  onClick={() => setMostrarPass(!mostrarPass)}
                  className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold text-sm px-4 rounded-xl transition"
                >
                  {mostrarPass ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 p-2.5 rounded-lg">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-[#15803d] hover:bg-emerald-800 text-white font-bold py-3.5 rounded-xl transition shadow-sm"
            >
              INICIAR SESIÓN
            </button>
          </form>

          <div className="border-t border-slate-200 pt-4">
            <p className="text-center text-xs font-bold uppercase tracking-wider text-slate-800 mb-3">
              CARGAR CREDENCIALES DE PRUEBA (QA):
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={cargarPrestador}
                className="bg-[#0b2559] hover:bg-blue-900 text-white text-xs font-bold py-3 px-2 rounded-xl transition"
              >
                1. Cargar Prestador Local
              </button>
              <button
                type="button"
                onClick={cargarAdmin}
                className="bg-amber-400 hover:bg-amber-500 text-slate-900 text-xs font-bold py-3 px-2 rounded-xl transition"
              >
                2. Cargar Admin Municipal
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}