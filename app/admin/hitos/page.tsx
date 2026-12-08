'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PuntoInteres } from '@/types/database';
import {
  obtenerHitosLocal,
  guardarHitoLocal,
  actualizarHitoLocal,
  toggleEstadoHitoLocal,
  extraerCoordenadasDesdeUrl,
} from '@/lib/mockDb';

export default function AdminHitosPage() {
  const [hitos, setHitos] = useState<PuntoInteres[]>([]);
  const [originUrl, setOriginUrl] = useState('http://localhost:3000');
  const [editandoId, setEditandoId] = useState<string | null>(null);

  const [nombre, setNombre] = useState('');
  const [rutaTuristica, setRutaTuristica] = useState('Casco Histórico');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [latitud, setLatitud] = useState(-33.3167);
  const [longitud, setLongitud] = useState(-71.4);
  const [gpsDetectado, setGpsDetectado] = useState(false);
  const [imagenUrl, setImagenUrl] = useState('');
  const [transcripcion, setTranscripcion] = useState('');
  const [audioNombre, setAudioNombre] = useState('');
  const [audioUrl, setAudioUrl] = useState('');

  useEffect(() => {
    setHitos(obtenerHitosLocal());
    if (typeof window !== 'undefined') {
      setOriginUrl(window.location.origin);
    }
  }, []);

  const handlePegarUrlMaps = (url: string) => {
    setGoogleMapsUrl(url);
    const coords = extraerCoordenadasDesdeUrl(url);
    if (coords) {
      setLatitud(coords.lat);
      setLongitud(coords.lng);
      setGpsDetectado(true);
    } else {
      setGpsDetectado(false);
    }
  };

  const limpiarFormulario = () => {
    setEditandoId(null);
    setNombre('');
    setRutaTuristica('Casco Histórico');
    setGoogleMapsUrl('');
    setLatitud(-33.3167);
    setLongitud(-71.4);
    setGpsDetectado(false);
    setImagenUrl('');
    setTranscripcion('');
    setAudioNombre('');
    setAudioUrl('');
  };

  const iniciarEdicion = (hito: PuntoInteres) => {
    setEditandoId(hito.id);
    setNombre(hito.nombre);
    setRutaTuristica(hito.ruta_turistica);
    setGoogleMapsUrl(hito.google_maps_url);
    setLatitud(hito.latitud);
    setLongitud(hito.longitud);
    setGpsDetectado(true);
    setImagenUrl(hito.imagen_url);
    setTranscripcion(hito.transcripcion_relato);
    setAudioNombre(hito.audio_nombre);
    setAudioUrl(hito.audio_url);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAudioNombre(file.name);
    const localBlobUrl = URL.createObjectURL(file);
    setAudioUrl(localBlobUrl);
  };

  const handleGuardarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !transcripcion.trim() || !googleMapsUrl.trim()) return;

    const datosComunes = {
      nombre: nombre.trim(),
      ruta_turistica: rutaTuristica,
      google_maps_url: googleMapsUrl.trim(),
      latitud,
      longitud,
      imagen_url:
        imagenUrl.trim() ||
        'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=800&q=80',
      transcripcion_relato: transcripcion.trim(),
      audio_nombre: audioNombre || 'relato_patrimonial.mp3',
      audio_url: audioUrl || '/audios_Casa_blanca/plaza_de_armas.mp3',
    };

    if (editandoId) {
      actualizarHitoLocal(editandoId, datosComunes);
    } else {
      guardarHitoLocal({
        ...datosComunes,
        estado: 'Abierto',
      });
    }

    setHitos(obtenerHitosLocal());
    limpiarFormulario();
  };

  const handleToggleEstado = (id: string) => {
    toggleEstadoHitoLocal(id);
    setHitos(obtenerHitosLocal());
  };

  const construirUrlQr = (hitoId: string) => {
    const destino = `${originUrl}/hito/${hitoId}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
      destino
    )}`;
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
              Municipalidad de Casablanca • Gestión Patrimonial
            </span>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Mantenedor de Hitos, Códigos QR y Audioguías
            </h1>
            <p className="text-sm text-slate-600">
              Vinculación directa por enlace de Google Maps, imágenes web y relatos accesibles WCAG 2.1 AA.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/admin/panel"
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition"
            >
              Ver Dashboard Analítico
            </Link>
            <Link
              href="/"
              className="px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-sm font-semibold transition"
            >
              Cerrar Sesión
            </Link>
          </div>
        </header>

        <section
          className={`p-6 rounded-2xl shadow-sm border transition ${
            editandoId
              ? 'bg-blue-50/60 border-blue-400'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              {editandoId
                ? `Editando Hito: ${nombre}`
                : 'Registrar Nuevo Hito Turístico y Generar Código QR'}
            </h2>
            {editandoId && (
              <button
                type="button"
                onClick={limpiarFormulario}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-300 px-3 py-1.5 rounded-lg"
              >
                Cancelar edición
              </button>
            )}
          </div>

          <form onSubmit={handleGuardarSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nombre del Atractivo *
              </label>
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Viña Casas del Bosque"
                className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ruta Turística
              </label>
              <select
                value={rutaTuristica}
                onChange={(e) => setRutaTuristica(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
              >
                <option value="Casco Histórico">Casco Histórico</option>
                <option value="Ruta Patrimonial">Ruta Patrimonial</option>
                <option value="Ruta Patrimonial y Religiosa">Ruta Patrimonial y Religiosa</option>
                <option value="Ruta del Vino y Paisaje">Ruta del Vino y Paisaje</option>
                <option value="Ruta Costera Quintay - Tunquén">Ruta Costera Quintay - Tunquén</option>
              </select>
            </div>

            {/* Enlace directo a Google Maps con extracción automática de GPS */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                URL de Google Maps del Lugar *
              </label>
              <input
                type="url"
                required
                value={googleMapsUrl}
                onChange={(e) => handlePegarUrlMaps(e.target.value)}
                placeholder="Pega la URL de Google Maps (ej: https://www.google.com/maps/place/...)"
                className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm"
              />
              <p className="text-[11px] mt-1 font-mono text-slate-600">
                {gpsDetectado
                  ? `GPS extraído automáticamente: ${latitud}, ${longitud}`
                  : `Coordenadas base valle: ${latitud}, ${longitud}`}
              </p>
            </div>

            {/* Imagen desde Google / Internet */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                URL de Imagen de Portada (Google Imágenes / Web)
              </label>
              <input
                type="url"
                value={imagenUrl}
                onChange={(e) => setImagenUrl(e.target.value)}
                placeholder="Clic derecho en foto de Google -> Copiar dirección de imagen"
                className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm"
              />
              {imagenUrl && (
                <div className="mt-2 flex items-center gap-3 bg-white p-2 rounded-xl border border-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagenUrl}
                    alt="Vista previa"
                    className="w-16 h-12 object-cover rounded-lg border border-slate-200"
                  />
                  <span className="text-xs text-slate-500">Vista previa de portada vinculada</span>
                </div>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {editandoId
                  ? 'Reemplazar Audio de la Historia (.mp3 / .wav) — Opcional'
                  : 'Subir Audio de la Historia del Lugar (.mp3 / .wav)'}
              </label>
              <input
                type="file"
                accept="audio/*"
                onChange={handleAudioUpload}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
              />
              {audioNombre && (
                <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-3 bg-white p-2.5 rounded-xl border border-slate-200">
                  <span className="text-xs text-emerald-700 font-semibold">
                    Audio activo: {audioNombre}
                  </span>
                  {audioUrl && (
                    <audio controls src={audioUrl} className="h-8 flex-1">
                      Tu navegador no soporta audio.
                    </audio>
                  )}
                </div>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Transcripción del Relato (Accesibilidad WCAG 2.1 AA) *
              </label>
              <textarea
                rows={3}
                required
                value={transcripcion}
                onChange={(e) => setTranscripcion(e.target.value)}
                placeholder="Escribe la historia narrada en el audio para personas con discapacidad auditiva..."
                className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2">
              {googleMapsUrl ? (
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Verificar ficha y galería pública en Google Maps ↗
                </a>
              ) : (
                <span className="text-xs text-slate-400">
                  Pega una URL de Google Maps para habilitar la vista previa
                </span>
              )}

              <div className="flex gap-2">
                {editandoId && (
                  <button
                    type="button"
                    onClick={limpiarFormulario}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-sm px-5 py-2.5 rounded-xl transition"
                  >
                    Cancelar
                  </button>
                )}
                <button
                  type="submit"
                  className="bg-blue-900 hover:bg-blue-800 text-white font-semibold text-sm px-6 py-2.5 rounded-xl transition"
                >
                  {editandoId ? 'Guardar Cambios' : 'Guardar Hito y Generar QR'}
                </button>
              </div>
            </div>
          </form>
        </section>

        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-blue-950 text-white text-xs uppercase">
                <th className="p-4">Imagen y Lugar</th>
                <th className="p-4">Ficha Google Maps</th>
                <th className="p-4">Código QR y API</th>
                <th className="p-4">Audioguía (WCAG 2.1 AA)</th>
                <th className="p-4">Estado</th>
                <th className="p-4">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {hitos.map((hito) => {
                const qrImageUrl = construirUrlQr(hito.id);

                return (
                  <tr
                    key={hito.id}
                    className={`align-top transition ${
                      editandoId === hito.id ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="p-4 max-w-xs">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={hito.imagen_url}
                        alt={hito.nombre}
                        className="w-full h-28 object-cover rounded-lg border border-slate-200 mb-2"
                      />
                      <p className="font-bold text-slate-900">{hito.nombre}</p>
                      <span className="inline-block text-xs bg-blue-50 text-blue-800 px-2 py-0.5 rounded font-medium mt-1">
                        {hito.ruta_turistica}
                      </span>
                      <p className="text-xs text-slate-600 mt-2 line-clamp-3">
                        {hito.transcripcion_relato}
                      </p>
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <p className="text-xs text-slate-600 font-mono">
                        Lat: {hito.latitud}
                      </p>
                      <p className="text-xs text-slate-600 font-mono mb-2">
                        Lng: {hito.longitud}
                      </p>
                      <a
                        href={hito.google_maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition"
                      >
                        Ver en Google Maps ↗
                      </a>
                    </td>

                    <td className="p-4">
                      <div className="flex flex-col items-center bg-white border border-slate-200 rounded-xl p-2 w-32">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={qrImageUrl}
                          alt={`QR ${hito.nombre}`}
                          className="w-24 h-24"
                        />
                        <Link
                          href={`/hito/${hito.id}`}
                          className="text-[11px] font-semibold text-blue-700 hover:underline mt-1"
                        >
                          Probar Vista QR
                        </Link>
                        <a
                          href={`/api/hitos/${hito.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-slate-500 hover:text-slate-800"
                        >
                          Endpoint API
                        </a>
                      </div>
                    </td>

                    <td className="p-4 min-w-[230px]">
                      <audio controls src={hito.audio_url} className="w-full h-9">
                        Tu navegador no soporta audio.
                      </audio>
                      <p className="text-xs text-slate-500 mt-1">{hito.audio_nombre}</p>
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          hito.estado === 'Abierto'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {hito.estado}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => iniciarEdicion(hito)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white transition"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleToggleEstado(hito.id)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white transition"
                        >
                          {hito.estado === 'Abierto' ? 'Ocultar en App' : 'Habilitar en App'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  );
}