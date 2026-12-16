'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface HitoDashboard {
  id: string;
  codigo_qr: string;
  nombre: string;
  ruta_turistica: string;
  estado: 'ACTIVO' | 'INACTIVO';
  lecturas_qr: number;
}

// Cifras ya protegidas por el servidor (k-anonimato): si `protegido` es true,
// cantidad y porcentaje vienen en null y se muestra "menos de 5".
interface DatoBarra {
  etiqueta: string;
  cantidad: number | null;
  porcentaje: number | null;
  protegido: boolean;
}

interface PaisFiltro {
  pais: string;
  cantidad: number | null;
  protegido: boolean;
}

interface ResumenSeguro {
  total: number | null;
  protegido: boolean;
  estadiaPromedio: number | null;
  porcentajePorElDia: number | null;
  porcentajePrimeraVisita: number | null;
  porcentajeRetornoAlto: number | null;
  motivacion: DatoBarra[];
  gasto: DatoBarra[];
  edad: DatoBarra[];
  procedencia: DatoBarra[];
}

interface RespuestaDashboard {
  hitos?: HitoDashboard[];
  kMin?: number;
  etiquetaProtegida?: string;
  paises?: PaisFiltro[];
  totalGeneral?: number | null;
  resumen?: ResumenSeguro | null;
  error?: string;
}

type ResultadoCarga = { ok: true; data: RespuestaDashboard } | { ok: false; error: string };

async function cargarDashboard(pais: string): Promise<ResultadoCarga> {
  try {
    const res = await fetch(`/api/dashboard?pais=${encodeURIComponent(pais)}`, { cache: 'no-store' });
    const data: RespuestaDashboard = await res.json();
    return res.ok
      ? { ok: true, data }
      : { ok: false, error: `Error al consultar métricas en Supabase: ${data.error}` };
  } catch {
    return { ok: false, error: 'No se pudo conectar con el servidor de analítica.' };
  }
}

export default function DashboardMunicipalPage() {
  const router = useRouter();
  const [paisFiltro, setPaisFiltro] = useState('TODOS');
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [kMin, setKMin] = useState(5);
  const [etiquetaProtegida, setEtiquetaProtegida] = useState('menos de 5');
  const [paises, setPaises] = useState<PaisFiltro[]>([]);
  const [totalGeneral, setTotalGeneral] = useState<number | null>(null);
  const [resumen, setResumen] = useState<ResumenSeguro | null>(null);
  const [lecturasQrTotales, setLecturasQrTotales] = useState(0);
  const [hitosRanking, setHitosRanking] = useState<HitoDashboard[]>([]);

  useEffect(() => {
    const rol = localStorage.getItem('casablanca_rol');
    if (rol !== 'ADMIN') {
      router.push('/');
    }
  }, [router]);

  const [recarga, setRecarga] = useState(0);

  // La consulta corre en el efecto; el estado se actualiza solo en el callback de la promesa.
  useEffect(() => {
    let activo = true;
    void cargarDashboard(paisFiltro).then((r) => {
      if (!activo) return;
      if (r.ok) {
        const hitos: HitoDashboard[] = r.data.hitos ?? [];
        setErrorCarga('');
        setHitosRanking([...hitos].sort((a, b) => b.lecturas_qr - a.lecturas_qr));
        setLecturasQrTotales(hitos.reduce((acc, h) => acc + h.lecturas_qr, 0));
        setKMin(r.data.kMin ?? 5);
        setEtiquetaProtegida(r.data.etiquetaProtegida ?? 'menos de 5');
        setPaises(r.data.paises ?? []);
        setTotalGeneral(r.data.totalGeneral ?? null);
        setResumen(r.data.resumen ?? null);
      } else {
        setErrorCarga(r.error);
      }
      setCargando(false);
    });
    return () => {
      activo = false;
    };
  }, [paisFiltro, recarga]);

  const cerrarSesion = () => {
    localStorage.removeItem('casablanca_rol');
    localStorage.removeItem('casablanca_usuario');
    router.push('/');
  };

  const textoCantidad = (cantidad: number | null) =>
    cantidad === null ? etiquetaProtegida : String(cantidad);

  const textoPorcentaje = (d: DatoBarra) =>
    d.protegido ? etiquetaProtegida : `${d.porcentaje}%`;

  const dato = (d: DatoBarra, unidad: string) => {
    const sufijo = unidad ? ' ' + unidad : '';
    if (d.protegido) return etiquetaProtegida + sufijo;
    return `${d.cantidad}${sufijo} (${d.porcentaje}%)`;
  };

  const anchoBarra = (d: DatoBarra) => (d.protegido ? 0 : d.porcentaje ?? 0);

  const totalEncuestas = resumen?.total ?? null;
  const grupoProtegido = Boolean(resumen?.protegido);
  const sinDatos = !grupoProtegido && totalEncuestas === null;
  const hayDetalleProtegido = Boolean(
    resumen &&
      [resumen.motivacion, resumen.gasto, resumen.edad, resumen.procedencia].some((lista) =>
        lista.some((d) => d.protegido)
      )
  );
  const motivacion = resumen?.motivacion ?? [];
  const gasto = resumen?.gasto ?? [];
  const edad = resumen?.edad ?? [];
  const origen = resumen?.procedencia ?? [];
  const porcentajePrimeraVisita = resumen?.porcentajePrimeraVisita ?? 0;
  const porcentajeRetornoAlto = resumen?.porcentajeRetornoAlto ?? 0;
  const maxQr = hitosRanking.length > 0 ? Math.max(...hitosRanking.map((h) => h.lecturas_qr), 1) : 1;

  return (
    <div className="min-h-screen flex bg-[#F4F7FA] text-[#111827]">
      <aside className="w-64 bg-[#0F2C59] text-white flex flex-col justify-between p-5 shrink-0">
        <div>
          <h1 className="font-bold text-lg mb-8">🏛️ MUNI CASABLANCA</h1>
          <nav className="space-y-2">
            <Link
              href="/admin/panel"
              className="block bg-[#1A7F3C] px-4 py-2.5 rounded-lg font-bold text-sm text-white"
            >
              📊 Estadísticas de Turismo
            </Link>
            <Link
              href="/admin/hitos"
              className="block hover:bg-white/10 px-4 py-2.5 rounded-lg text-sm text-white"
            >
              📍 Gestionar Hitos
            </Link>
            <Link
              href="/admin/rutas"
              className="block hover:bg-white/10 px-4 py-2.5 rounded-lg text-sm text-white"
            >
              🗺️ Gestionar Rutas y Premios
            </Link>
          </nav>
        </div>
        <div className="border-t border-white/20 pt-4">
          <p className="text-xs text-[#F8B853] font-bold">Perfil: Administración Municipal</p>
          <p className="text-[11px] text-slate-300 mt-1">Cumplimiento Ley N° 21.719 (K ≥ 5)</p>
        </div>
      </aside>

      <main className="flex-1 p-8 space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#0F2C59]">
              Resumen de Visitas y Estadísticas Comunales
            </h2>
            <p className="text-sm text-slate-600">
              Observatorio Turístico Inteligente — Datos 100% Anonimizados en Supabase
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setCargando(true);
                setRecarga((n) => n + 1);
              }}
              className="bg-white hover:bg-slate-100 text-[#0F2C59] border border-slate-300 font-semibold px-4 py-2 rounded-lg text-sm cursor-pointer"
            >
              ↻ Actualizar
            </button>
            <button
              onClick={cerrarSesion}
              className="bg-[#F8B853] hover:bg-amber-400 text-[#0F2C59] font-bold px-4 py-2 rounded-lg text-sm cursor-pointer"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-end justify-between gap-4 shadow-sm">
          <div>
            <label className="block text-xs font-bold text-[#0F2C59] mb-1">
              Filtrar por País / Procedencia (Prueba K-Anonimato)
            </label>
            <select
              value={paisFiltro}
              onChange={(e) => {
                setCargando(true);
                setPaisFiltro(e.target.value);
              }}
              className="p-2.5 rounded-lg border border-[#0F2C59] text-sm font-medium bg-[#F4F7FA] text-[#111827]"
            >
              <option value="TODOS">
                Todos los orígenes ({textoCantidad(totalGeneral)} registros)
              </option>
              {paises.map((p) => (
                <option key={p.pais} value={p.pais}>
                  {p.pais} ({textoCantidad(p.cantidad)} registros)
                </option>
              ))}
            </select>
          </div>

          <span className="text-xs font-semibold bg-green-100 text-[#1A7F3C] px-3 py-1.5 rounded-full">
            ✅ Sincronizado con PostgreSQL y PWA Turista
          </span>
        </div>

        {cargando && (
          <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-600">
            Cargando métricas desde Supabase...
          </div>
        )}

        {!cargando && errorCarga && (
          <div
            role="alert"
            className="bg-amber-50 border-2 border-[#F8B853] text-[#0F2C59] p-6 rounded-xl font-bold shadow-sm"
          >
            {errorCarga}
          </div>
        )}

        {!cargando && !errorCarga && (
          <>
            {grupoProtegido || sinDatos ? (
              <div
                aria-live="polite"
                className="bg-amber-50 border-2 border-[#F8B853] text-[#0F2C59] p-6 rounded-xl shadow-sm space-y-2"
              >
                {grupoProtegido && (
                  <>
                    <p className="text-xl font-extrabold">
                      🛡️ {paisFiltro}: {etiquetaProtegida} visitantes registrados
                    </p>
                    <p className="text-sm">
                      La municipalidad puede ver que llegan visitantes de este origen, pero el detalle
                      (edad, gasto, motivo) de grupos con menos de {kMin} personas no se muestra, para que
                      nadie pueda ser reconocido (k-anonimato, k = {kMin}; Ley N° 21.719).
                    </p>
                  </>
                )}
                {sinDatos && (
                  <p className="font-bold">Sin datos registrados para el filtro seleccionado.</p>
                )}
              </div>
            ) : (
            <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-500 uppercase">Encuestas en Recepción</p>
                <p className="text-3xl font-extrabold text-[#0F2C59] mt-2">{textoCantidad(totalEncuestas)}</p>
                <p className="text-xs text-[#1A7F3C] font-semibold mt-1">Fichas anónimas validadas</p>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-500 uppercase">Lecturas Códigos QR</p>
                <p className="text-3xl font-extrabold text-[#1A7F3C] mt-2">
                  {lecturasQrTotales.toLocaleString('es-CL')}
                </p>
                <p className="text-xs text-slate-500 mt-1">Escaneos reales en PWA Turista</p>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-500 uppercase">Estadía Promedio</p>
                <p className="text-3xl font-extrabold text-[#0F2C59] mt-2">{resumen?.estadiaPromedio ?? 0} Días</p>
                <p className="text-xs text-slate-500 mt-1">Pernoctación promedio comunal</p>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-500 uppercase">Visitantes por el Día</p>
                <p className="text-3xl font-extrabold text-[#0F2C59] mt-2">{resumen?.porcentajePorElDia ?? 0}%</p>
                <p className="text-xs text-slate-500 mt-1">Excursionistas sin pernoctación</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-base text-[#0F2C59] mb-1">
                  🏷️ Motivación Principal de la Visita
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  Distribución porcentual según encuestas en recepción
                </p>
                <div className="space-y-4">
                  {motivacion.map((item) => (
                    <div key={item.etiqueta}>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>{item.etiqueta}</span>
                        <span className="text-[#0F2C59]">
                          {dato(item, 'visitas')}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-[#0F2C59] h-3 rounded-full transition-all duration-500"
                          style={{ width: `${anchoBarra(item)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-base text-[#0F2C59] mb-1">
                  💰 Gasto Diario Estimado por Turista
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  Impacto económico directo en comercio y viñas locales
                </p>
                <div className="space-y-4">
                  {gasto.map((item) => (
                    <div key={item.etiqueta}>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>{item.etiqueta}</span>
                        <span className="text-[#1A7F3C]">
                          {dato(item, 'personas')}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-[#1A7F3C] h-3 rounded-full transition-all duration-500"
                          style={{ width: `${anchoBarra(item)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-base text-[#0F2C59] mb-1">
                  👥 Perfil por Rango Etario
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  Segmentación demográfica de visitantes
                </p>
                <div className="space-y-3">
                  {edad.map((item) => (
                    <div key={item.etiqueta}>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>{item.etiqueta}</span>
                        <span>{textoPorcentaje(item)}</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2.5">
                        <div
                          className="bg-[#F8B853] h-2.5 rounded-full"
                          style={{ width: `${anchoBarra(item)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-base text-[#0F2C59] mb-1">
                  🌎 Procedencia de Visitantes
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  Turismo nacional vs. receptivo extranjero
                </p>
                <div className="space-y-3">
                  {origen.map((item) => (
                    <div key={item.etiqueta}>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>{item.etiqueta}</span>
                        <span>
                          {dato(item, '')}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2.5">
                        <div
                          className="bg-[#0F2C59] h-2.5 rounded-full"
                          style={{ width: `${anchoBarra(item)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-base text-[#0F2C59] mb-1">
                    🔄 Fidelización e Intención de Regreso
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">Métricas clave para postulación FNDR</p>

                  <div className="space-y-4">
                    <div className="bg-[#F4F7FA] p-3.5 rounded-lg border border-slate-200">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-[#334155]">
                          Primera Visita a Casablanca
                        </span>
                        <span className="text-lg font-extrabold text-[#0F2C59]">
                          {porcentajePrimeraVisita}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-300 rounded-full h-2 mt-2">
                        <div
                          className="bg-[#0F2C59] h-2 rounded-full"
                          style={{ width: `${porcentajePrimeraVisita}%` }}
                        />
                      </div>
                    </div>

                    <div className="bg-[#F4F7FA] p-3.5 rounded-lg border border-slate-200">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-[#334155]">
                          Alta Intención de Regreso
                        </span>
                        <span className="text-lg font-extrabold text-[#1A7F3C]">
                          {porcentajeRetornoAlto}%
                        </span>
                      </div>
                      <div className="w-full bg-slate-300 rounded-full h-2 mt-2">
                        <div
                          className="bg-[#1A7F3C] h-2 rounded-full"
                          style={{ width: `${porcentajeRetornoAlto}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 mt-4">
                  * Base calculada sobre {textoCantidad(totalEncuestas)} registros anónimos validados.
                </p>
              </div>
            </div>

            {hayDetalleProtegido && (
              <p className="text-xs text-slate-600">
                🛡️ Las categorías marcadas como &quot;{etiquetaProtegida}&quot; tienen menos de {kMin} personas:
                se informan sin cifra exacta para proteger la privacidad (k-anonimato, k = {kMin}).
              </p>
            )}
            </>
            )}

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-base text-[#0F2C59] mb-1">
                📲 Ranking de Lecturas QR por Punto de Interés
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Trazabilidad territorial sincronizada con el catálogo de hitos y visitas de la PWA
              </p>
              <div className="space-y-3">
                {hitosRanking.map((hito) => (
                  <div key={hito.id} className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                    <div className="md:col-span-4 text-xs font-bold flex items-center gap-2">
                      <span>{hito.nombre}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] ${
                          hito.estado === 'ACTIVO'
                            ? 'bg-green-100 text-[#1A7F3C]'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {hito.estado}
                      </span>
                    </div>
                    <div className="md:col-span-6 w-full bg-slate-200 rounded-full h-3">
                      <div
                        className="bg-[#1A7F3C] h-3 rounded-full"
                        style={{ width: `${Math.round((hito.lecturas_qr / maxQr) * 100)}%` }}
                      />
                    </div>
                    <div className="md:col-span-2 text-right text-xs font-extrabold text-[#0F2C59]">
                      {hito.lecturas_qr.toLocaleString('es-CL')} lecturas
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}