'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { validarRutChileno, formatearRut } from '@/lib/rutValidator';

const ESTABLECIMIENTOS_AUTORIZADOS = [
  { rut: '76.543.210-3', nombre: 'Viña Casas del Bosque' },
  { rut: '77.111.222-8', nombre: 'Hotel Boutique Casablanca' },
  { rut: '78.222.333-4', nombre: 'Restaurante Tanino' },
];

export default function RegistroPrestadorPage() {
  const router = useRouter();
  const [rutEstablecimiento, setRutEstablecimiento] = useState('76.543.210-3');
  const [errorRut, setErrorRut] = useState('');
  const [procedencia, setProcedencia] = useState('Chile (Región Metropolitana)');
  const [rangoEtario, setRangoEtario] = useState('Entre 31 y 45 años');
  const [sexoVoluntario, setSexoVoluntario] = useState('Prefiere no responder');
  const [motivoVisita, setMotivoVisita] = useState('Enoturismo y Cata en Viñas');
  const [diasEstadia, setDiasEstadia] = useState<number>(2);
  const [gastoDiario, setGastoDiario] = useState('Entre $45.000 y $85.000 CLP');
  const [primeraVisita, setPrimeraVisita] = useState(true);
  const [intencionRegreso, setIntencionRegreso] = useState('Alta (Volvería pronto)');
  const [consentimiento, setConsentimiento] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensajeSistema, setMensajeSistema] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  useEffect(() => {
    const rol = localStorage.getItem('casablanca_rol');
    if (rol !== 'PRESTADOR') {
      router.push('/');
    }
  }, [router]);

  const handleRutChange = (valor: string) => {
    const formateado = formatearRut(valor);
    setRutEstablecimiento(formateado);
    if (formateado.length >= 9 && !validarRutChileno(formateado)) {
      setErrorRut('El RUT del establecimiento ingresado no es válido. Por favor, revise los números y el dígito verificador.');
    } else {
      setErrorRut('');
    }
  };

  const handleGuardarFicha = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensajeSistema(null);

    if (!validarRutChileno(rutEstablecimiento)) {
      setErrorRut('El RUT del establecimiento ingresado no es válido. Por favor, revise los números y el dígito verificador.');
      return;
    }

    const existe = ESTABLECIMIENTOS_AUTORIZADOS.find((est) => est.rut === rutEstablecimiento);
    if (!existe) {
      setMensajeSistema({
        tipo: 'error',
        texto: 'RUT válido matemáticamente, pero no está registrado. Prueba con: 76.543.210-3 (Viña Casas del Bosque).',
      });
      return;
    }

    if (!consentimiento) {
      setMensajeSistema({
        tipo: 'error',
        texto: 'Debe confirmar la obtención del consentimiento informado del visitante (Ley N° 21.719).',
      });
      return;
    }

    setGuardando(true);
    try {
      const res = await fetch('/api/fichas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rut_establecimiento: rutEstablecimiento,
          procedencia,
          rango_etario: rangoEtario,
          sexo_voluntario: sexoVoluntario,
          motivo_visita: motivoVisita,
          dias_estadia: diasEstadia,
          gasto_diario: gastoDiario,
          primera_visita: primeraVisita,
          intencion_regreso: intencionRegreso,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo guardar la encuesta en Supabase');
      }

      setMensajeSistema({
        tipo: 'ok',
        texto: `✅ Ficha guardada en Supabase de forma 100% anónima para ${existe.nombre}. Ya se refleja en el Dashboard Admin.`,
      });
      setConsentimiento(false);
    } catch (err) {
      setMensajeSistema({
        tipo: 'error',
        texto: err instanceof Error ? err.message : 'Error de conexión al guardar la ficha.',
      });
    } finally {
      setGuardando(false);
    }
  };

  const cerrarSesion = () => {
    localStorage.removeItem('casablanca_rol');
    localStorage.removeItem('casablanca_usuario');
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-[#F4F7FA]">
      <header className="bg-[#0F2C59] text-white px-6 py-4 flex flex-wrap justify-between items-center gap-4">
        <h1 className="font-bold text-lg">CASABLANCA CONECTADO | Registro de Visitantes</h1>
        <div className="flex items-center gap-3">
          <span className="bg-[#1A7F3C] px-3 py-1 rounded-full text-xs font-bold">
            🟢 Viña Casas del Bosque (Conectado a Supabase)
          </span>
          <button
            type="button"
            onClick={cerrarSesion}
            className="bg-[#F8B853] text-[#0F2C59] px-4 py-1.5 rounded-lg text-sm font-bold cursor-pointer"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        <div className="bg-white border-2 border-[#1A7F3C] rounded-lg p-4 mb-6">
          <p className="text-[#1A7F3C] font-bold text-sm">
            🛡️ REGISTRO 100% ANÓNIMO Y CONFIDENCIAL (Ley N° 21.719 — Privacidad desde el Diseño)
          </p>
          <p className="text-xs text-[#334155] mt-1">
            Este formulario nunca pide ni guarda nombre, RUT, teléfono ni correo del turista. RUTs de prueba válidos: 76.543.210-3 | 77.111.222-8 | 78.222.333-4
          </p>
        </div>

        <form onSubmit={handleGuardarFicha} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h2 className="text-xl font-bold text-[#0F2C59]">Nuevo Registro Estadístico de Visitante</h2>

          <div>
            <label className="block text-sm font-bold mb-1">RUT del Establecimiento Turístico *</label>
            <input
              type="text"
              required
              value={rutEstablecimiento}
              onChange={(e) => handleRutChange(e.target.value)}
              className={`w-full md:w-1/2 px-3 py-2 rounded-lg border-2 ${
                errorRut ? 'border-red-600 bg-red-50' : 'border-[#0F2C59] bg-[#F4F7FA]'
              }`}
            />
            {errorRut && <p className="text-red-600 text-xs font-bold mt-1">⚠️ {errorRut}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold mb-1">1. País o Comuna de Procedencia *</label>
              <select value={procedencia} onChange={(e) => setProcedencia(e.target.value)} className="w-full p-2.5 rounded-lg border border-[#0F2C59] bg-[#F4F7FA]">
                <option>Chile (Región Metropolitana)</option>
                <option>Chile (Región de Valparaíso)</option>
                <option>Brasil (Extranjero)</option>
                <option>Argentina (Extranjero)</option>
                <option>Europa (Extranjero)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1">2. Rango Etario *</label>
              <select value={rangoEtario} onChange={(e) => setRangoEtario(e.target.value)} className="w-full p-2.5 rounded-lg border border-[#0F2C59] bg-[#F4F7FA]">
                <option>18 a 30 años</option>
                <option>Entre 31 y 45 años</option>
                <option>46 a 60 años</option>
                <option>Más de 60 años (Adulto Mayor)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1">3. Sexo (Campo Voluntario)</label>
              <select value={sexoVoluntario} onChange={(e) => setSexoVoluntario(e.target.value)} className="w-full p-2.5 rounded-lg border border-slate-400 bg-[#F4F7FA]">
                <option>Prefiere no responder</option>
                <option>Femenino</option>
                <option>Masculino</option>
                <option>Otro</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1">4. Motivación Principal de la Visita *</label>
              <select value={motivoVisita} onChange={(e) => setMotivoVisita(e.target.value)} className="w-full p-2.5 rounded-lg border border-[#0F2C59] bg-[#F4F7FA]">
                <option>Enoturismo y Cata en Viñas</option>
                <option>Gastronomía Local</option>
                <option>Turismo Costero (Quintay / Tunquén)</option>
                <option>Patrimonio Histórico y Cultural</option>
                <option>Turismo Religioso (Lo Vásquez)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1">5. Días de Estadía en Casablanca *</label>
              <input type="number" min={0} max={60} required value={diasEstadia} onChange={(e) => setDiasEstadia(Number(e.target.value))} className="w-full p-2.5 rounded-lg border border-[#0F2C59] bg-[#F4F7FA]" />
            </div>

            <div>
              <label className="block text-sm font-bold mb-1">6. Gasto Diario Estimado por Persona *</label>
              <select value={gastoDiario} onChange={(e) => setGastoDiario(e.target.value)} className="w-full p-2.5 rounded-lg border border-[#0F2C59] bg-[#F4F7FA]">
                <option>Menos de $25.000 CLP</option>
                <option>Entre $25.000 y $45.000 CLP</option>
                <option>Entre $45.000 y $85.000 CLP</option>
                <option>Más de $85.000 CLP</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1">7. ¿Es su primera visita a Casablanca? *</label>
              <select value={primeraVisita ? 'SI' : 'NO'} onChange={(e) => setPrimeraVisita(e.target.value === 'SI')} className="w-full p-2.5 rounded-lg border border-[#0F2C59] bg-[#F4F7FA]">
                <option value="SI">Sí, primera vez en la comuna</option>
                <option value="NO">No, ha visitado anteriormente</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1">8. Intención de Regreso *</label>
              <select value={intencionRegreso} onChange={(e) => setIntencionRegreso(e.target.value)} className="w-full p-2.5 rounded-lg border border-[#0F2C59] bg-[#F4F7FA]">
                <option>Alta (Volvería pronto)</option>
                <option>Media (Depende de oferta/eventos)</option>
                <option>Baja (Solo visita de paso)</option>
              </select>
            </div>
          </div>

          <div className="bg-[#F4F7FA] border border-[#0F2C59] rounded-lg p-4 flex items-start gap-3">
            <input id="consentimiento" type="checkbox" checked={consentimiento} onChange={(e) => setConsentimiento(e.target.checked)} className="mt-1 w-5 h-5 accent-[#1A7F3C]" />
            <label htmlFor="consentimiento" className="text-sm">
              <span className="font-bold text-[#0F2C59] block">Autorización del visitante (Consentimiento Informado Obligatorio) *</span>
              Confirmo que informé al visitante que estos datos son anónimos y aceptó participar en la estadística comunal.
            </label>
          </div>

          {mensajeSistema && (
            <div role="alert" className={`p-3 rounded-lg text-sm font-bold ${mensajeSistema.tipo === 'ok' ? 'bg-green-100 text-[#1A7F3C]' : 'bg-red-100 text-red-700'}`}>
              {mensajeSistema.texto}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => { setConsentimiento(false); setMensajeSistema(null); }} className="bg-[#F8B853] text-[#0F2C59] font-bold px-6 py-2.5 rounded-lg cursor-pointer">
              Limpiar
            </button>
            <button type="submit" disabled={guardando} className="bg-[#1A7F3C] disabled:opacity-50 text-white font-bold px-8 py-2.5 rounded-lg cursor-pointer">
              {guardando ? 'GUARDANDO EN SUPABASE...' : 'GUARDAR REGISTRO'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}