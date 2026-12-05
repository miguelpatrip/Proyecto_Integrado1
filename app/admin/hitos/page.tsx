'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PuntoInteres } from '@/types/database';
import { obtenerHitosLocal, guardarHitoLocal, toggleEstadoHitoLocal } from '@/lib/mockDb';

export default function GestionHitosPage() {
  const router = useRouter();
  const [hitos, setHitos] = useState<PuntoInteres[]>([]);
  const [nombre, setNombre] = useState('');
  const [ruta, setRuta] = useState('Casco Histórico');
  const [latitud, setLatitud] = useState('');
  const [longitud, setLongitud] = useState('');
  const [transcripcion, setTranscripcion] = useState('');
  const [audioNombre, setAudioNombre] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [errorForm, setErrorForm] = useState('');
  const [reproduciendoId, setReproduciendoId] = useState<string | null>(null);

  // Guardia de Seguridad RBAC
  useEffect(() => {
    const rol = localStorage.getItem('casablanca_rol');
    if (rol !== 'ADMIN') {
      router.push('/');
      return;
    }
    setHitos(obtenerHitosLocal());
  }, [router]);

  const handleArchivoAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setAudioNombre('');
      setAudioUrl('');
      return;
    }
    setAudioNombre(file.name);
    const urlTemporal = URL.createObjectURL(file);
    setAudioUrl(urlTemporal);
  };

  const crearHito = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorForm('');

    if (!nombre.trim() || !latitud.trim() || !longitud.trim() || !transcripcion.trim()) {
      setErrorForm('Faltan datos obligatorios: nombre, coordenadas GPS y transcripción accesible (WCAG 2.1 AA).');
      return;
    }

    guardarHitoLocal({
      nombre: nombre.trim(),
      ruta_turistica: ruta,
      latitud: parseFloat(latitud),
      longitud: parseFloat(longitud),
      transcripcion_relato: transcripcion.trim(),
      audio_nombre: audioNombre || `audioguia_${nombre.trim().toLowerCase().replace(/\s+/g, '_')}.mp3`,
      audio_url: audioUrl || undefined,
      estado: 'Abierto',
    });

    setNombre('');
    setLatitud('');
    setLongitud('');
    setTranscripcion('');
    setAudioNombre('');
    setAudioUrl('');
    setHitos(obtenerHitosLocal());
  };

  const alternarVisibilidad = (id: string) => {
    toggleEstadoHitoLocal(id);
    setHitos(obtenerHitosLocal());
  };

  const reproducirRelatoVoz = (hito: PuntoInteres) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    if (reproduciendoId === hito.id) {
      setReproduciendoId(null);
      return;
    }

    const locucion = new SpeechSynthesisUtterance(`${hito.nombre}. ${hito.transcripcion_relato}`);
    locucion.lang = 'es-CL';
    locucion.rate = 0.98;
    locucion.onend = () => setReproduciendoId(null);
    locucion.onerror = () => setReproduciendoId(null);

    setReproduciendoId(hito.id);
    window.speechSynthesis.speak(locucion);
  };

  const cerrarSesion = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    localStorage.removeItem('casablanca_rol');
    localStorage.removeItem('casablanca_usuario');
    router.push('/');
  };

  return (
    <div className="min-h-screen flex bg-[#F4F7FA] text-[#111827]">
      <aside className="w-64 bg-[#0F2C59] text-white flex flex-col justify-between p-5 shrink-0">
        <div>
          <h1 className="font-bold text-lg mb-8">🏛️ MUNI CASABLANCA</h1>
          <nav className="space-y-2">
            <Link href="/admin/panel" className="block hover:bg-white/10 px-4 py-2.5 rounded-lg text-sm text-white">
              📊 Estadísticas de Turismo
            </Link>
            <Link href="/admin/hitos" className="block bg-[#1A7F3C] px-4 py-2.5 rounded-lg font-bold text-sm text-white">
              📍 Gestionar Rutas y Lugares
            </Link>
          </nav>
        </div>
        <div className="border-t border-white/20 pt-4">
          <p className="text-xs text-[#F8B853] font-bold">Perfil: Administración Municipal</p>
          <p className="text-[11px] text-slate-300 mt-1">Accesibilidad WCAG 2.1 AA (Audio + Texto)</p>
        </div>
      </aside>

      <main className="flex-1 p-8 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-[#0F2C59]">Administración de Rutas y Atractivos Turísticos</h2>
            <p className="text-sm text-slate-600">Catálogo patrimonial con audioguía y transcripción accesible</p>
          </div>
          <button
            onClick={cerrarSesion}
            className="bg-[#F8B853] hover:bg-amber-400 text-[#0F2C59] font-bold px-4 py-2 rounded-lg text-sm cursor-pointer"
          >
            Cerrar Sesión
          </button>
        </div>

        {/* Formulario de Creación con Audio y Transcripción */}
        <form onSubmit={crearHito} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-[#0F2C59]">Agregar Nuevo Punto de Interés y Audioguía</h3>
          {errorForm && <p className="text-red-600 text-sm font-bold">⚠️ {errorForm}</p>}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Nombre del lugar *"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="p-2.5 rounded border border-slate-300 bg-[#F4F7FA]"
            />
            <select
              value={ruta}
              onChange={(e) => setRuta(e.target.value)}
              className="p-2.5 rounded border border-slate-300 bg-[#F4F7FA]"
            >
              <option>Casco Histórico</option>
              <option>Ruta Patrimonial</option>
              <option>Ruta Patrimonial y Religiosa</option>
              <option>Ruta del Vino y Paisaje</option>
              <option>Ruta Costera (Quintay/Tunquén)</option>
            </select>
            <input
              type="text"
              placeholder="Latitud (Ej: -33.3167) *"
              value={latitud}
              onChange={(e) => setLatitud(e.target.value)}
              className="p-2.5 rounded border border-slate-300 bg-[#F4F7FA]"
            />
            <input
              type="text"
              placeholder="Longitud (Ej: -71.4000) *"
              value={longitud}
              onChange={(e) => setLongitud(e.target.value)}
              className="p-2.5 rounded border border-slate-300 bg-[#F4F7FA]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="md:col-span-2">
              <textarea
                rows={2}
                placeholder="Reseña y transcripción del audio (Obligatorio para accesibilidad WCAG 2.1 AA) *"
                value={transcripcion}
                onChange={(e) => setTranscripcion(e.target.value)}
                className="w-full p-2.5 rounded border border-slate-300 bg-[#F4F7FA]"
              />
            </div>

            <div className="bg-[#F4F7FA] border border-dashed border-[#0F2C59] rounded-lg p-3">
              <label className="block text-xs font-bold text-[#0F2C59] mb-1">
                🎧 Archivo de Audio de la Reseña (.MP3 / .WAV)
              </label>
              <input
                type="file"
                accept="audio/*"
                onChange={handleArchivoAudio}
                className="text-xs w-full cursor-pointer"
              />
              {audioNombre && (
                <p className="text-[11px] text-[#1A7F3C] font-bold mt-1">✅ Cargado: {audioNombre}</p>
              )}
            </div>
          </div>

          <button type="submit" className="bg-[#1A7F3C] hover:bg-[#156931] text-white font-bold px-6 py-2.5 rounded-lg cursor-pointer">
            + GUARDAR HITO Y AUDIOGUÍA
          </button>
        </form>

        {/* Tabla de Hitos con Reproductor de Audio y Baja Lógica */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0F2C59] text-white">
              <tr>
                <th className="p-3">Lugar y Reseña</th>
                <th className="p-3">Ruta</th>
                <th className="p-3">Audioguía (WCAG 2.1 AA)</th>
                <th className="p-3">Lecturas QR</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Acción (Baja Lógica)</th>
              </tr>
            </thead>
            <tbody>
              {hitos.map((h) => (
                <tr key={h.id} className="border-b border-slate-200 align-top">
                  <td className="p-3 max-w-xs">
                    <p className="font-bold text-[#0F2C59]">{h.nombre}</p>
                    <p className="text-xs text-slate-600 mt-1">{h.transcripcion_relato}</p>
                    <p className="text-[11px] text-slate-400 mt-1">GPS: {h.latitud}, {h.longitud}</p>
                  </td>
                  <td className="p-3 text-xs font-medium">{h.ruta_turistica}</td>
                  <td className="p-3">
                    {h.audio_url ? (
                      <div className="space-y-1">
                        <audio controls src={h.audio_url} className="h-8 w-48" />
                        <p className="text-[11px] text-slate-500">{h.audio_nombre}</p>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <button
                          type="button"
                          onClick={() => reproducirRelatoVoz(h)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                            reproduciendoId === h.id
                              ? 'bg-red-600 text-white'
                              : 'bg-[#0F2C59] text-white hover:bg-blue-900'
                          }`}
                        >
                          {reproduciendoId === h.id ? '⏹️ Detener Audio' : '🔊 Escuchar Reseña'}
                        </button>
                        <p className="text-[11px] text-slate-500">🎧 {h.audio_nombre || 'audioguia_es.mp3'}</p>
                      </div>
                    )}
                  </td>
                  <td className="p-3 font-bold text-[#0F2C59]">{h.lecturas_qr.toLocaleString('es-CL')}</td>
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        h.estado === 'Abierto' ? 'bg-green-100 text-[#1A7F3C]' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {h.estado}
                    </span>
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => alternarVisibilidad(h.id)}
                      className="bg-[#F8B853] hover:bg-amber-400 text-[#0F2C59] font-bold px-3 py-1.5 rounded text-xs cursor-pointer"
                    >
                      {h.estado === 'Abierto' ? 'Ocultar en App' : 'Volver a Mostrar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}