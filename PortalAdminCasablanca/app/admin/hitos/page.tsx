'use client';

<<<<<<< HEAD
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

interface RutaOption {
  id: string;
  nombre: string;
  categoria: string;
  estado: string;
}

interface HitoReal {
  id: string;
  ruta_id: string;
  ruta_nombre?: string;
  codigo_qr: string;
  nombre: string;
  descripcion: string;
  imagen_url: string | null;
  latitud: number;
  longitud: number;
  orden: number;
  estado: 'ACTIVO' | 'INACTIVO';
  horario_abre: string | null;
  horario_cierra: string | null;
  audio_url: string | null;
  transcripcion: string | null;
  relato_titulo: string | null;
  narrador: string | null;
  google_maps_url: string | null;
  lecturas_qr?: number;
}

function extraerCoordenadasDesdeUrl(url: string): { lat: number; lng: number } | null {
  const matchArroba = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (matchArroba) return { lat: parseFloat(matchArroba[1]), lng: parseFloat(matchArroba[2]) };

  const matchData = url.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (matchData) return { lat: parseFloat(matchData[1]), lng: parseFloat(matchData[2]) };

  const matchQuery = url.match(/[?&]query=(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (matchQuery) return { lat: parseFloat(matchQuery[1]), lng: parseFloat(matchQuery[2]) };

  return null;
}

export default function AdminHitosPage() {
  const [rutas, setRutas] = useState<RutaOption[]>([]);
  const [hitos, setHitos] = useState<HitoReal[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [subiendoAudio, setSubiendoAudio] = useState(false);
  const [subiendoImagen, setSubiendoImagen] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [nombre, setNombre] = useState('');
  const [rutaId, setRutaId] = useState('');
  const [codigoQr, setCodigoQr] = useState('');
=======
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
>>>>>>> origin/main
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [latitud, setLatitud] = useState(-33.3167);
  const [longitud, setLongitud] = useState(-71.4);
  const [gpsDetectado, setGpsDetectado] = useState(false);
<<<<<<< HEAD
  const [horarioAbre, setHorarioAbre] = useState('09:00');
  const [horarioCierra, setHorarioCierra] = useState('19:00');
  const [relatoTitulo, setRelatoTitulo] = useState('');
  const [narrador, setNarrador] = useState('Archivo Patrimonial Municipal');
  const [imagenUrl, setImagenUrl] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [audioNombre, setAudioNombre] = useState('');
  const [transcripcion, setTranscripcion] = useState('');

  const webAppUrl = (
    process.env.NEXT_PUBLIC_WEBAPP_TURISMO_URL || 'http://localhost:3001'
  ).replace(/\/$/, '');

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      const [resRutas, resHitos] = await Promise.all([
        fetch('/api/rutas', { cache: 'no-store' }),
        fetch('/api/hitos', { cache: 'no-store' }),
      ]);

      const dataRutas = await resRutas.json();
      const dataHitos = await resHitos.json();

      if (Array.isArray(dataRutas)) {
        setRutas(dataRutas);
        if (dataRutas.length > 0) {
          setRutaId((prev) => prev || dataRutas[0].id);
        }
      }
      if (Array.isArray(dataHitos)) {
        setHitos(dataHitos);
      }
    } catch {
      setMensaje({ tipo: 'error', texto: 'Error de conexión con Supabase.' });
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);
=======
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
>>>>>>> origin/main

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

<<<<<<< HEAD
  const subirArchivoAStorage = async (file: File, bucket: 'audioguias' | 'imagenes-hitos') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('bucket', bucket);

    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Error al subir archivo a Supabase Storage');
    }
    return data as { url: string; nombre: string };
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubiendoAudio(true);
    setMensaje(null);
    try {
      const res = await subirArchivoAStorage(file, 'audioguias');
      setAudioUrl(res.url);
      setAudioNombre(res.nombre);
      setMensaje({ tipo: 'ok', texto: `Audioguía "${res.nombre}" subida a Supabase Storage.` });
    } catch (err) {
      setMensaje({
        tipo: 'error',
        texto: err instanceof Error ? err.message : 'No se pudo subir el audio.',
      });
    } finally {
      setSubiendoAudio(false);
    }
  };

  const handleImagenUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubiendoImagen(true);
    setMensaje(null);
    try {
      const res = await subirArchivoAStorage(file, 'imagenes-hitos');
      setImagenUrl(res.url);
      setMensaje({ tipo: 'ok', texto: `Imagen "${res.nombre}" subida a Supabase Storage.` });
    } catch (err) {
      setMensaje({
        tipo: 'error',
        texto: err instanceof Error ? err.message : 'No se pudo subir la imagen.',
      });
    } finally {
      setSubiendoImagen(false);
    }
  };

  const limpiarFormulario = () => {
    setEditandoId(null);
    setNombre('');
    setCodigoQr('');
=======
  const limpiarFormulario = () => {
    setEditandoId(null);
    setNombre('');
    setRutaTuristica('Casco Histórico');
>>>>>>> origin/main
    setGoogleMapsUrl('');
    setLatitud(-33.3167);
    setLongitud(-71.4);
    setGpsDetectado(false);
<<<<<<< HEAD
    setHorarioAbre('09:00');
    setHorarioCierra('19:00');
    setRelatoTitulo('');
    setNarrador('Archivo Patrimonial Municipal');
    setImagenUrl('');
    setAudioUrl('');
    setAudioNombre('');
    setTranscripcion('');
  };

  const iniciarEdicion = (hito: HitoReal) => {
    setEditandoId(hito.id);
    setNombre(hito.nombre);
    setRutaId(hito.ruta_id);
    setCodigoQr(hito.codigo_qr);
    setGoogleMapsUrl(hito.google_maps_url || '');
    setLatitud(hito.latitud);
    setLongitud(hito.longitud);
    setGpsDetectado(true);
    setHorarioAbre(hito.horario_abre || '09:00');
    setHorarioCierra(hito.horario_cierra || '19:00');
    setRelatoTitulo(hito.relato_titulo || '');
    setNarrador(hito.narrador || 'Archivo Patrimonial Municipal');
    setImagenUrl(hito.imagen_url || '');
    setAudioUrl(hito.audio_url || '');
    setAudioNombre(hito.audio_url ? hito.audio_url.split('/').pop() || 'Audio vinculado' : '');
    setTranscripcion(hito.transcripcion || hito.descripcion || '');
    setMensaje(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGuardarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !transcripcion.trim() || !rutaId) return;

    setGuardando(true);
    setMensaje(null);

    const payload = {
      ruta_id: rutaId,
      codigo_qr: codigoQr.trim() || undefined,
      nombre: nombre.trim(),
      descripcion: transcripcion.trim(),
      google_maps_url:
        googleMapsUrl.trim() ||
        `https://www.google.com/maps/search/?api=1&query=${latitud},${longitud}`,
      latitud,
      longitud,
      horario_abre: horarioAbre,
      horario_cierra: horarioCierra,
      relato_titulo: relatoTitulo.trim() || `Relato: ${nombre.trim()}`,
      narrador: narrador.trim() || 'Archivo Patrimonial Municipal',
      imagen_url:
        imagenUrl.trim() ||
        'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=800&q=80',
      audio_url: audioUrl || null,
      transcripcion: transcripcion.trim(),
    };

    try {
      const endpoint = editandoId ? `/api/hitos/${editandoId}` : '/api/hitos';
      const method = editandoId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al guardar el hito');
      }

      setMensaje({
        tipo: 'ok',
        texto: editandoId
          ? `Hito "${data.nombre}" actualizado en Supabase.`
          : `Hito "${data.nombre}" creado con código QR ${data.codigo_qr}.`,
      });
      limpiarFormulario();
      await cargarDatos();
    } catch (err) {
      setMensaje({
        tipo: 'error',
        texto: err instanceof Error ? err.message : 'No se pudo guardar en Supabase.',
      });
    } finally {
      setGuardando(false);
    }
  };

  const handleToggleEstado = async (hito: HitoReal) => {
    const nuevoEstado = hito.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO';
    try {
      const res = await fetch(`/api/hitos/${hito.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      if (res.ok) {
        await cargarDatos();
      }
    } catch {
      setMensaje({ tipo: 'error', texto: 'No se pudo cambiar el estado del hito.' });
    }
  };

  const construirDestinoPwa = (codigo: string) => `${webAppUrl}/hitos/${codigo}`;

  const construirImagenQr = (codigo: string) => {
    const destino = construirDestinoPwa(codigo);
    return `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
=======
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
>>>>>>> origin/main
      destino
    )}`;
  };

  return (
<<<<<<< HEAD
    <main className="min-h-screen bg-[#F4F7FA] text-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F2C59]">
              Municipalidad de Casablanca • Gestión Patrimonial Conectada
=======
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
              Municipalidad de Casablanca • Gestión Patrimonial
>>>>>>> origin/main
            </span>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Mantenedor de Hitos, Códigos QR y Audioguías
            </h1>
            <p className="text-sm text-slate-600">
<<<<<<< HEAD
              Sincronizado en tiempo real con Supabase y la PWA Turista ({webAppUrl}).
=======
              Vinculación directa por enlace de Google Maps, imágenes web y relatos accesibles WCAG 2.1 AA.
>>>>>>> origin/main
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/admin/panel"
<<<<<<< HEAD
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition min-h-[44px] flex items-center"
=======
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition"
>>>>>>> origin/main
            >
              Ver Dashboard Analítico
            </Link>
            <Link
              href="/"
<<<<<<< HEAD
              className="px-4 py-2.5 rounded-xl bg-[#0F2C59] hover:bg-blue-950 text-white text-sm font-semibold transition min-h-[44px] flex items-center"
=======
              className="px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-sm font-semibold transition"
>>>>>>> origin/main
            >
              Cerrar Sesión
            </Link>
          </div>
        </header>

<<<<<<< HEAD
        {mensaje && (
          <div
            role="status"
            className={`p-4 rounded-xl border text-sm font-medium ${
              mensaje.tipo === 'ok'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-red-50 border-red-300 text-red-900'
            }`}
          >
            {mensaje.texto}
          </div>
        )}

        <section
          className={`p-6 rounded-2xl shadow-sm border transition ${
            editandoId ? 'bg-blue-50/60 border-blue-400' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#0F2C59]">
=======
        <section
          className={`p-6 rounded-2xl shadow-sm border transition ${
            editandoId
              ? 'bg-blue-50/60 border-blue-400'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">
>>>>>>> origin/main
              {editandoId
                ? `Editando Hito: ${nombre}`
                : 'Registrar Nuevo Hito Turístico y Generar Código QR'}
            </h2>
            {editandoId && (
              <button
                type="button"
                onClick={limpiarFormulario}
<<<<<<< HEAD
                className="text-xs font-semibold text-slate-700 hover:text-slate-950 bg-white border border-slate-300 px-3 py-2 rounded-lg min-h-[44px]"
=======
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-300 px-3 py-1.5 rounded-lg"
>>>>>>> origin/main
              >
                Cancelar edición
              </button>
            )}
          </div>

          <form onSubmit={handleGuardarSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
<<<<<<< HEAD
              <label htmlFor="nombre-hito" className="block text-xs font-semibold text-slate-700 mb-1">
                Nombre del Atractivo *
              </label>
              <input
                id="nombre-hito"
=======
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nombre del Atractivo *
              </label>
              <input
>>>>>>> origin/main
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
<<<<<<< HEAD
                placeholder="Ej: Ex Estación de Ferrocarriles"
                className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2C59]"
=======
                placeholder="Ej: Viña Casas del Bosque"
                className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm"
>>>>>>> origin/main
              />
            </div>

            <div>
<<<<<<< HEAD
              <label htmlFor="ruta-select" className="block text-xs font-semibold text-slate-700 mb-1">
                Ruta Turística (Supabase) *
              </label>
              <select
                id="ruta-select"
                required
                value={rutaId}
                onChange={(e) => setRutaId(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2C59]"
              >
                {rutas.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombre} ({r.categoria})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="codigo-qr" className="block text-xs font-semibold text-slate-700 mb-1">
                Código QR del Tótem (ej. QR-CASCO-03)
              </label>
              <input
                id="codigo-qr"
                type="text"
                value={codigoQr}
                onChange={(e) => setCodigoQr(e.target.value)}
                disabled={Boolean(editandoId)}
                placeholder="Dejar vacío para generar automático"
                className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2.5 text-sm disabled:bg-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="horario-abre" className="block text-xs font-semibold text-slate-700 mb-1">
                  Horario Apertura
                </label>
                <input
                  id="horario-abre"
                  type="time"
                  value={horarioAbre}
                  onChange={(e) => setHorarioAbre(e.target.value)}
                  className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="horario-cierra" className="block text-xs font-semibold text-slate-700 mb-1">
                  Horario Cierre
                </label>
                <input
                  id="horario-cierra"
                  type="time"
                  value={horarioCierra}
                  onChange={(e) => setHorarioCierra(e.target.value)}
                  className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="relato-titulo" className="block text-xs font-semibold text-slate-700 mb-1">
                Título del Relato (Audioguía)
              </label>
              <input
                id="relato-titulo"
                type="text"
                value={relatoTitulo}
                onChange={(e) => setRelatoTitulo(e.target.value)}
                placeholder="Ej: Historia ferroviaria del valle"
                className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="narrador-relato" className="block text-xs font-semibold text-slate-700 mb-1">
                Narrador / Fuente del Relato
              </label>
              <input
                id="narrador-relato"
                type="text"
                value={narrador}
                onChange={(e) => setNarrador(e.target.value)}
                placeholder="Ej: Archivo Patrimonial Municipal"
                className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="maps-url" className="block text-xs font-semibold text-slate-700 mb-1">
                URL de Google Maps del Lugar
              </label>
              <input
                id="maps-url"
                type="url"
                value={googleMapsUrl}
                onChange={(e) => handlePegarUrlMaps(e.target.value)}
                placeholder="https://www.google.com/maps/place/..."
                className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2.5 text-sm"
              />
              <p className="text-[11px] mt-1 font-mono text-slate-600">
                {gpsDetectado
                  ? `GPS extraído: ${latitud}, ${longitud}`
                  : `Coordenadas base: ${latitud}, ${longitud}`}
              </p>
            </div>

            <div>
              <label htmlFor="imagen-url" className="block text-xs font-semibold text-slate-700 mb-1">
                Imagen de Portada (Subir archivo o pegar URL)
              </label>
              <div className="flex flex-col gap-2">
                <input
                  id="imagen-url"
                  type="url"
                  value={imagenUrl}
                  onChange={(e) => setImagenUrl(e.target.value)}
                  placeholder="https://... o sube una imagen abajo"
                  className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm"
                />
                <input
                  type="file"
                  accept="image/*"
                  aria-label="Subir imagen a Supabase Storage"
                  onChange={handleImagenUpload}
                  disabled={subiendoImagen}
                  className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-xs bg-white"
                />
              </div>
              {subiendoImagen && (
                <p className="text-xs text-blue-700 mt-1">Subiendo imagen a Supabase Storage...</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="audio-file" className="block text-xs font-semibold text-slate-700 mb-1">
                Subir Audioguía (.mp3 / .wav) a Supabase Storage
              </label>
              <input
                id="audio-file"
                type="file"
                accept="audio/*"
                onChange={handleAudioUpload}
                disabled={subiendoAudio}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
              />
              {subiendoAudio && (
                <p className="text-xs text-blue-700 mt-1">Subiendo audio MP3 a Supabase Storage...</p>
              )}
              {audioUrl && (
                <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-3 bg-white p-2.5 rounded-xl border border-slate-200">
                  <span className="text-xs text-emerald-800 font-semibold">
                    Audio en nube: {audioNombre || 'Archivo listo'}
                  </span>
                  <audio controls src={audioUrl} className="h-8 flex-1">
                    Tu navegador no soporta audio.
                  </audio>
=======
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
>>>>>>> origin/main
                </div>
              )}
            </div>

            <div className="md:col-span-2">
<<<<<<< HEAD
              <label htmlFor="transcripcion-relato" className="block text-xs font-semibold text-slate-700 mb-1">
                Transcripción del Relato (Accesibilidad WCAG 2.1 AA) *
              </label>
              <textarea
                id="transcripcion-relato"
=======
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
>>>>>>> origin/main
                rows={3}
                required
                value={transcripcion}
                onChange={(e) => setTranscripcion(e.target.value)}
<<<<<<< HEAD
                placeholder="Texto completo del relato narrado..."
=======
                placeholder="Escribe la historia narrada en el audio para personas con discapacidad auditiva..."
>>>>>>> origin/main
                className="w-full border border-slate-300 bg-white rounded-xl px-3 py-2 text-sm"
              />
            </div>

<<<<<<< HEAD
            <div className="md:col-span-2 flex justify-end gap-2 pt-2">
              {editandoId && (
                <button
                  type="button"
                  onClick={limpiarFormulario}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-sm px-5 py-2.5 rounded-xl transition min-h-[44px]"
                >
                  Cancelar
                </button>
              )}
              <button
                type="submit"
                disabled={guardando || subiendoAudio || subiendoImagen}
                className="bg-[#1A7F3C] hover:bg-emerald-800 disabled:opacity-50 text-white font-semibold text-sm px-6 py-2.5 rounded-xl transition min-h-[44px]"
              >
                {guardando
                  ? 'Guardando en Supabase...'
                  : editandoId
                  ? 'Guardar Cambios'
                  : 'Guardar Hito y Generar QR'}
              </button>
=======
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
>>>>>>> origin/main
            </div>
          </form>
        </section>

        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
<<<<<<< HEAD
          {cargando ? (
            <div className="p-8 text-center text-sm text-slate-600">
              Cargando hitos desde Supabase...
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0F2C59] text-white text-xs uppercase">
                  <th className="p-4">Lugar y Ruta</th>
                  <th className="p-4">Ubicación y Horario</th>
                  <th className="p-4">QR Conectado a PWA</th>
                  <th className="p-4">Audioguía (WCAG 2.1 AA)</th>
                  <th className="p-4">Visitas / Estado</th>
                  <th className="p-4">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {hitos.map((hito) => {
                  const destinoPwa = construirDestinoPwa(hito.codigo_qr);
                  const qrImageUrl = construirImagenQr(hito.codigo_qr);

                  return (
                    <tr
                      key={hito.id}
                      className={`align-top transition ${
                        editandoId === hito.id ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="p-4 max-w-xs">
                        {hito.imagen_url && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={hito.imagen_url}
                            alt={hito.nombre}
                            className="w-full h-28 object-cover rounded-lg border border-slate-200 mb-2"
                          />
                        )}
                        <p className="font-bold text-slate-900">{hito.nombre}</p>
                        <span className="inline-block text-xs bg-blue-50 text-[#0F2C59] px-2 py-0.5 rounded font-medium mt-1">
                          {hito.ruta_nombre}
                        </span>
                        <p className="text-xs text-slate-600 mt-2 line-clamp-3">
                          {hito.transcripcion}
                        </p>
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        <p className="text-xs text-slate-600 font-mono">Lat: {hito.latitud}</p>
                        <p className="text-xs text-slate-600 font-mono mb-2">Lng: {hito.longitud}</p>
                        {hito.horario_abre && hito.horario_cierra && (
                          <p className="text-xs text-slate-700 font-medium mb-2">
                            Horario: {hito.horario_abre} - {hito.horario_cierra}
                          </p>
                        )}
                        {hito.google_maps_url && (
                          <a
                            href={hito.google_maps_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition"
                          >
                            Ver en Google Maps ↗
                          </a>
                        )}
                      </td>

                      <td className="p-4">
                        <div className="flex flex-col items-center bg-white border border-slate-200 rounded-xl p-2.5 w-40">
                          <span className="text-[11px] font-mono font-bold text-[#0F2C59] mb-1">
                            {hito.codigo_qr}
                          </span>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={qrImageUrl}
                            alt={`QR ${hito.nombre}`}
                            className="w-24 h-24"
                          />
                          <a
                            href={destinoPwa}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-semibold text-blue-700 hover:underline mt-1.5 text-center"
                          >
                            Abrir en PWA Turista ↗
                          </a>
                        </div>
                      </td>

                      <td className="p-4 min-w-[230px]">
                        {hito.relato_titulo && (
                          <p className="text-xs font-bold text-slate-800 mb-1">
                            {hito.relato_titulo}
                          </p>
                        )}
                        {hito.audio_url ? (
                          <audio controls src={hito.audio_url} className="w-full h-9">
                            Tu navegador no soporta audio.
                          </audio>
                        ) : (
                          <span className="text-xs text-slate-400 italic">
                            Sin archivo de audio aún
                          </span>
                        )}
                        {hito.narrador && (
                          <p className="text-xs text-slate-500 mt-1">Voz: {hito.narrador}</p>
                        )}
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            hito.estado === 'ACTIVO'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {hito.estado}
                        </span>
                        <p className="text-xs text-slate-600 mt-2 font-medium">
                          Escaneos QR: <strong>{hito.lecturas_qr ?? 0}</strong>
                        </p>
                      </td>

                      <td className="p-4">
                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={() => iniciarEdicion(hito)}
                            className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#0F2C59] hover:bg-blue-950 text-white transition min-h-[44px]"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleEstado(hito)}
                            className="px-3 py-2 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white transition min-h-[44px]"
                          >
                            {hito.estado === 'ACTIVO' ? 'Ocultar en App' : 'Habilitar en App'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
=======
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
>>>>>>> origin/main
        </section>
      </div>
    </main>
  );
}