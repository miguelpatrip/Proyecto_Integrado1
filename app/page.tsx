'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const USUARIOS_PRUEBA = [
  {
    correo: 'turismo@municipalidadcasablanca.cl',
    password: 'Casablanca2026*',
    rol: 'ADMIN',
    nombre: 'Encargado Oficina de Turismo',
    ruta: '/admin/panel',
  },
  {
    correo: 'recepcion@vinacasasdelbosque.cl',
    password: 'Prestador2026*',
    rol: 'PRESTADOR',
    nombre: 'Recepción Viña Casas del Bosque',
    ruta: '/prestador',
  },
];

export default function LoginPortalPage() {
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarClave, setMostrarClave] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const usuarioValido = USUARIOS_PRUEBA.find(
      (u) => u.correo.toLowerCase() === correo.trim().toLowerCase() && u.password === password
    );

    if (!usuarioValido) {
      setErrorMsg('Credenciales incorrectas o usuario no autorizado en el portal municipal.');
      return;
    }

    localStorage.setItem('casablanca_rol', usuarioValido.rol);
    localStorage.setItem('casablanca_usuario', usuarioValido.nombre);
    router.push(usuarioValido.ruta);
  };

  const autocompletarPerfil = (tipo: 'ADMIN' | 'PRESTADOR') => {
    const u = USUARIOS_PRUEBA.find((item) => item.rol === tipo)!;
    setCorreo(u.correo);
    setPassword(u.password);
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA]">
      <header className="bg-[#0F2C59] text-white px-6 py-4 flex flex-wrap justify-between items-center gap-2">
        <h1 className="font-bold text-lg">MUNICIPALIDAD DE CASABLANCA — Destino Turístico Conectado</h1>
        <span className="bg-[#1A7F3C] text-white text-xs font-semibold px-3 py-1.5 rounded-full">
          🔒 Control de Acceso RBAC Activo
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-xl shadow-md border border-slate-200 p-8">
          <div className="bg-[#0F2C59] text-white text-center py-3 rounded-lg font-bold mb-6">
            ACCESO AL PORTAL DE TURISMO
          </div>

          {errorMsg && (
            <div role="alert" className="bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
              ⚠️ {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="correo" className="block text-sm font-bold text-[#334155] mb-1">
                Correo electrónico *
              </label>
              <input
                id="correo"
                type="email"
                required
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="usuario@municipalidadcasablanca.cl"
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-[#F4F7FA]"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-bold text-[#334155] mb-1">
                Contraseña *
              </label>
              <div className="flex gap-2">
                <input
                  id="password"
                  type={mostrarClave ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-[#F4F7FA]"
                />
                <button
                  type="button"
                  onClick={() => setMostrarClave(!mostrarClave)}
                  className="bg-[#F8B853] text-[#0F2C59] font-bold px-3 rounded-lg text-sm cursor-pointer"
                >
                  {mostrarClave ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#1A7F3C] hover:bg-[#156931] text-white font-bold py-3 rounded-lg cursor-pointer"
            >
              INICIAR SESIÓN
            </button>
          </form>

          {/* Selector de Cuentas de Prueba para Evaluación */}
          <div className="mt-6 pt-4 border-t border-slate-200 space-y-2">
            <p className="text-xs font-bold text-slate-500 text-center">
              CARGAR CREDENCIALES DE PRUEBA (QA):
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => autocompletarPerfil('PRESTADOR')}
                className="bg-[#0F2C59] text-white text-xs font-bold py-2 px-3 rounded cursor-pointer"
              >
                1. Cargar Prestador Local
              </button>
              <button
                type="button"
                onClick={() => autocompletarPerfil('ADMIN')}
                className="bg-[#F8B853] text-[#0F2C59] text-xs font-bold py-2 px-3 rounded cursor-pointer"
              >
                2. Cargar Admin Municipal
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}