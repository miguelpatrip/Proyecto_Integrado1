'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

interface Insignia {
  nombre: string;
  descripcion: string;
  premio: string;
  icono_url: string;
  activa: boolean;
}

interface Ruta {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  distancia_km: number;
  imagen_url: string | null;
  estado: 'ACTIVO' | 'INACTIVO';
  insignias: Insignia | Insignia[] | null;
}

const CATEGORIAS = [
  ['PATRIMONIO', 'Patrimonio'],
  ['ENOTURISMO', 'Viñedos'],
  ['GASTRONOMIA', 'Gastronomía'],
  ['NATURALEZA', 'Naturaleza'],
  ['PLAYAS', 'Playas'],
  ['TURISMO_RURAL', 'Turismo rural'],
  ['RELIGIOSO', 'Religioso'],
];

function obtenerInsignia(insignias: Ruta['insignias']): Insignia | null {
  return Array.isArray(insignias) ? insignias[0] ?? null : insignias;
}

export default function AdminRutasPage() {
  const [rutas, setRutas] = useState<Ruta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria] = useState('PATRIMONIO');
  const [distancia, setDistancia] = useState('1');
  const [imagenUrl, setImagenUrl] = useState('');
  const [premioActivo, setPremioActivo] = useState(false);
  const [premioNombre, setPremioNombre] = useState('');
  const [premioDescripcion, setPremioDescripcion] = useState('');
  const [premioDetalle, setPremioDetalle] = useState('');
  const [premioIconoUrl, setPremioIconoUrl] = useState('');

  const cargarRutas = useCallback(async () => {
    setCargando(true);
    try {
      const res = await fetch('/api/rutas', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudieron cargar las rutas.');
      if (!Array.isArray(data)) throw new Error('La respuesta de rutas no tiene el formato esperado.');
      setRutas(data);
    } catch (error) {
      setMensaje({
        tipo: 'error',
        texto: error instanceof Error ? error.message : 'No se pudieron cargar las rutas.',
      });
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void cargarRutas();
  }, [cargarRutas]);

  const limpiarFormulario = () => {
    setEditandoId(null);
    setNombre('');
    setDescripcion('');
    setCategoria('PATRIMONIO');
    setDistancia('1');
    setImagenUrl('');
    setPremioActivo(false);
    setPremioNombre('');
    setPremioDescripcion('');
    setPremioDetalle('');
    setPremioIconoUrl('');
    setMensaje(null);
  };

  const iniciarEdicion = (ruta: Ruta) => {
    const insignia = obtenerInsignia(ruta.insignias);
    setEditandoId(ruta.id);
    setNombre(ruta.nombre);
    setDescripcion(ruta.descripcion);
    setCategoria(ruta.categoria);
    setDistancia(String(ruta.distancia_km));
    setImagenUrl(ruta.imagen_url ?? '');
    setPremioActivo(Boolean(insignia?.activa));
    setPremioNombre(insignia?.nombre ?? '');
    setPremioDescripcion(insignia?.descripcion ?? '');
    setPremioDetalle(insignia?.premio ?? '');
    setPremioIconoUrl(insignia?.icono_url ?? '');
    setMensaje(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const guardar = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setGuardando(true);
    setMensaje(null);

    try {
      const rutaRes = await fetch(editandoId ? `/api/rutas/${editandoId}` : '/api/rutas', {
        method: editandoId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre,
          descripcion,
          categoria,
          distancia_km: distancia,
          imagen_url: imagenUrl || null,
        }),
      });
      const ruta = await rutaRes.json();
      if (!rutaRes.ok) throw new Error(ruta.error || 'No se pudo guardar la ruta.');

      setEditandoId(ruta.id);
      const premioRes = await fetch(`/api/rutas/${ruta.id}/insignia`, {
        method: premioActivo ? 'PUT' : 'DELETE',
        ...(premioActivo
          ? {
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                nombre: premioNombre,
                descripcion: premioDescripcion,
                premio: premioDetalle,
                icono_url: premioIconoUrl,
                activa: true,
              }),
            }
          : {}),
      });
      const premio = await premioRes.json();
      if (!premioRes.ok) {
        setMensaje({
          tipo: 'error',
          texto: `La ruta se guardó, pero el premio no se pudo actualizar: ${premio.error || 'error desconocido'}`,
        });
        await cargarRutas();
        return;
      }

      setMensaje({
        tipo: 'ok',
        texto: `Ruta "${ruta.nombre}" y su contenido turístico guardados. La webapp mostrará los cambios al actualizar sus datos.`,
      });
      await cargarRutas();
    } catch (error) {
      setMensaje({
        tipo: 'error',
        texto: error instanceof Error ? error.message : 'No se pudo guardar la ruta.',
      });
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (ruta: Ruta) => {
    const activar = ruta.estado === 'INACTIVO';
    if (!activar && !window.confirm(`¿Quitar "${ruta.nombre}" de la web turística? Sus hitos y visitas se conservarán.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/rutas/${ruta.id}`, {
        method: activar ? 'PATCH' : 'DELETE',
        ...(activar
          ? {
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ estado: 'ACTIVO' }),
            }
          : {}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo cambiar el estado de la ruta.');
      setMensaje({
        tipo: 'ok',
        texto: activar
          ? `Ruta "${ruta.nombre}" publicada en la web turística.`
          : `Ruta "${ruta.nombre}" retirada de la web turística.`,
      });
      await cargarRutas();
    } catch (error) {
      setMensaje({
        tipo: 'error',
        texto: error instanceof Error ? error.message : 'No se pudo cambiar el estado de la ruta.',
      });
    }
  };

  return (
    <main className="min-h-screen bg-[#F4F7FA] p-6 text-slate-900">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0F2C59]">
              Municipalidad de Casablanca • Contenido conectado
            </p>
            <h1 className="mt-1 text-2xl font-bold">Gestionar rutas y premios</h1>
            <p className="mt-1 text-sm text-slate-600">
              Los datos activos se publican en la web turística a través de Supabase.
            </p>
          </div>
          <nav className="flex flex-wrap gap-2">
            <Link href="/admin/hitos" className="rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold">
              Gestionar hitos
            </Link>
            <Link href="/admin/panel" className="rounded-xl bg-[#0F2C59] px-4 py-3 text-sm font-semibold text-white">
              Dashboard
            </Link>
          </nav>
        </header>

        {mensaje && (
          <div
            role="status"
            className={`rounded-xl border p-4 text-sm font-medium ${
              mensaje.tipo === 'ok'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-red-300 bg-red-50 text-red-900'
            }`}
          >
            {mensaje.texto}
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#0F2C59]">
              {editandoId ? `Editando: ${nombre}` : 'Crear ruta turística'}
            </h2>
            {editandoId && (
              <button type="button" onClick={limpiarFormulario} className="rounded-lg border px-3 py-2 text-sm">
                Cancelar edición
              </button>
            )}
          </div>

          <form onSubmit={guardar} className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-semibold">
              Nombre de la ruta *
              <input
                required
                maxLength={100}
                value={nombre}
                onChange={(event) => setNombre(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
              />
            </label>
            <label className="text-sm font-semibold">
              Categoría *
              <select
                required
                value={categoria}
                onChange={(event) => setCategoria(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal"
              >
                {CATEGORIAS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Distancia (km) *
              <input
                required
                type="number"
                min="0.01"
                max="999.99"
                step="0.01"
                value={distancia}
                onChange={(event) => setDistancia(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
              />
            </label>
            <label className="text-sm font-semibold">
              Imagen de la ruta (URL)
              <input
                type="url"
                value={imagenUrl}
                onChange={(event) => setImagenUrl(event.target.value)}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
              />
            </label>
            <label className="text-sm font-semibold md:col-span-2">
              Descripción *
              <textarea
                required
                value={descripcion}
                onChange={(event) => setDescripcion(event.target.value)}
                rows={3}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
              />
            </label>

            <fieldset className="space-y-3 rounded-xl border border-slate-200 p-4 md:col-span-2">
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={premioActivo}
                  onChange={(event) => setPremioActivo(event.target.checked)}
                />
                Publicar un premio para esta ruta en la webapp
              </label>
              {premioActivo && (
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="text-sm font-semibold">
                    Nombre del premio *
                    <input
                      required
                      maxLength={60}
                      value={premioNombre}
                      onChange={(event) => setPremioNombre(event.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
                    />
                  </label>
                  <label className="text-sm font-semibold">
                    Detalle del premio *
                    <input
                      required
                      maxLength={150}
                      value={premioDetalle}
                      onChange={(event) => setPremioDetalle(event.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
                    />
                  </label>
                  <label className="text-sm font-semibold md:col-span-2">
                    Descripción del premio *
                    <textarea
                      required
                      maxLength={200}
                      value={premioDescripcion}
                      onChange={(event) => setPremioDescripcion(event.target.value)}
                      rows={2}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
                    />
                  </label>
                  <label className="text-sm font-semibold md:col-span-2">
                    Imagen del premio (URL) *
                    <input
                      required
                      type="url"
                      value={premioIconoUrl}
                      onChange={(event) => setPremioIconoUrl(event.target.value)}
                      placeholder="https://..."
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal"
                    />
                  </label>
                </div>
              )}
            </fieldset>

            <div className="flex justify-end gap-2 md:col-span-2">
              <button
                type="submit"
                disabled={guardando}
                className="min-h-11 rounded-xl bg-[#1A7F3C] px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {guardando ? 'Guardando…' : editandoId ? 'Guardar cambios' : 'Crear ruta'}
              </button>
            </div>
          </form>
        </section>

        <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          {cargando ? (
            <p className="p-8 text-center text-sm text-slate-600">Cargando rutas…</p>
          ) : rutas.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-600">No hay rutas registradas.</p>
          ) : (
            <table className="w-full border-collapse text-left">
              <thead className="bg-[#0F2C59] text-xs uppercase text-white">
                <tr>
                  <th className="p-4">Ruta</th>
                  <th className="p-4">Premio</th>
                  <th className="p-4">Estado</th>
                  <th className="p-4">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {rutas.map((ruta) => {
                  const insignia = obtenerInsignia(ruta.insignias);
                  return (
                    <tr key={ruta.id} className="align-top">
                      <td className="p-4">
                        {ruta.imagen_url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={ruta.imagen_url} alt="" className="mb-2 h-20 w-32 rounded-lg object-cover" />
                        )}
                        <strong>{ruta.nombre}</strong>
                        <p className="mt-1 max-w-md text-slate-600">{ruta.descripcion}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {ruta.categoria} · {ruta.distancia_km} km
                        </p>
                      </td>
                      <td className="p-4">
                        {insignia?.activa ? (
                          <>
                            <strong>{insignia.nombre}</strong>
                            <p className="mt-1 text-slate-600">{insignia.descripcion}</p>
                            <p className="mt-1 text-xs text-slate-500">{insignia.premio}</p>
                          </>
                        ) : <span className="text-slate-500">Sin premio publicado</span>}
                      </td>
                      <td className="p-4">
                        <span className={ruta.estado === 'ACTIVO' ? 'text-emerald-700' : 'text-amber-700'}>
                          {ruta.estado}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex min-w-32 flex-col gap-2">
                          <button
                            type="button"
                            onClick={() => iniciarEdicion(ruta)}
                            className="min-h-11 rounded-lg bg-[#0F2C59] px-3 py-2 text-xs font-semibold text-white"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => void cambiarEstado(ruta)}
                            className="min-h-11 rounded-lg bg-amber-300 px-3 py-2 text-xs font-semibold text-[#0F2C59]"
                          >
                            {ruta.estado === 'ACTIVO' ? 'Quitar de webapp' : 'Publicar'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </main>
  );
}
