'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { obtenerFichasLocal, obtenerHitosLocal, FichaGuardada } from '@/lib/mockDb';
import { PuntoInteres } from '@/types/database';

interface DatoBarra {
  etiqueta: string;
  cantidad: number;
  porcentaje: number;
}

function agruparPorCampo(lista: FichaGuardada[], campo: keyof FichaGuardada): DatoBarra[] {
  const conteo: Record<string, number> = {};
  lista.forEach((item) => {
    const valor = String(item[campo]);
    conteo[valor] = (conteo[valor] || 0) + 1;
  });

  return Object.entries(conteo)
    .map(([etiqueta, cantidad]) => ({
      etiqueta,
      cantidad,
      porcentaje: Math.round((cantidad / lista.length) * 100),
    }))
    .sort((a, b) => b.cantidad - a.cantidad);
}

export default function DashboardMunicipalPage() {
  const router = useRouter();
  const [paisFiltro, setPaisFiltro] = useState('TODOS');
  const [totalEncuestas, setTotalEncuestas] = useState(0);
  const [lecturasQrTotales, setLecturasQrTotales] = useState(0);
  const [estadiaPromedio, setEstadiaPromedio] = useState(0);
  const [porcentajePorElDia, setPorcentajePorElDia] = useState(0);
  const [avisoPrivacidad, setAvisoPrivacidad] = useState('');

  // Estados para los gráficos dinámicos
  const [datosMotivacion, setDatosMotivacion] = useState<DatoBarra[]>([]);
  const [datosGasto, setDatosGasto] = useState<DatoBarra[]>([]);
  const [datosEdad, setDatosEdad] = useState<DatoBarra[]>([]);
  const [datosOrigen, setDatosOrigen] = useState<DatoBarra[]>([]);
  const [porcentajePrimeraVisita, setPorcentajePrimeraVisita] = useState(0);
  const [porcentajeRetornoAlto, setPorcentajeRetornoAlto] = useState(0);
  const [hitosRanking, setHitosRanking] = useState<PuntoInteres[]>([]);

  // Guardia de Seguridad RBAC
  useEffect(() => {
    const rol = localStorage.getItem('casablanca_rol');
    if (rol !== 'ADMIN') {
      router.push('/');
    }
  }, [router]);

  const cargarEstadisticas = () => {
    setAvisoPrivacidad('');
    const todas = obtenerFichasLocal();
    const hitos = obtenerHitosLocal();

    setHitosRanking([...hitos].sort((a, b) => b.lecturas_qr - a.lecturas_qr));
    setLecturasQrTotales(hitos.reduce((acc, h) => acc + h.lecturas_qr, 0));

    const filtradas =
      paisFiltro === 'TODOS'
        ? todas
        : todas.filter((f) => f.procedencia.toLowerCase().includes(paisFiltro.toLowerCase()));

    // Regla K-Anonimato (k >= 5): protege la privacidad bajo Ley N° 21.719
    if (filtradas.length > 0 && filtradas.length < 5) {
      setTotalEncuestas(0);
      setAvisoPrivacidad(
        `Por protección de privacidad (K-Anonimato >= 5, Ley N° 21.719), el filtro "${paisFiltro}" tiene solo ${filtradas.length} registro(s). Se requieren al menos 5 registros para desplegar gráficos.`
      );
      return;
    }

    if (filtradas.length === 0) {
      setTotalEncuestas(0);
      setAvisoPrivacidad('Sin datos registrados para el filtro seleccionado.');
      return;
    }

    setTotalEncuestas(filtradas.length);

    const sumaDias = filtradas.reduce((acc, r) => acc + r.dias_estadia, 0);
    setEstadiaPromedio(Number((sumaDias / filtradas.length).toFixed(1)));

    const porElDia = filtradas.filter((r) => r.dias_estadia === 0).length;
    setPorcentajePorElDia(Math.round((porElDia / filtradas.length) * 100));

    const primeras = filtradas.filter((r) => r.primera_visita).length;
    setPorcentajePrimeraVisita(Math.round((primeras / filtradas.length) * 100));

    const retornoAlto = filtradas.filter((r) => r.intencion_regreso.startsWith('Alta')).length;
    setPorcentajeRetornoAlto(Math.round((retornoAlto / filtradas.length) * 100));

    // Agrupaciones para gráficos
    setDatosMotivacion(agruparPorCampo(filtradas, 'motivacion_visita'));
    setDatosGasto(agruparPorCampo(filtradas, 'gasto_diario'));
    setDatosEdad(agruparPorCampo(filtradas, 'rango_edad'));
    setDatosOrigen(agruparPorCampo(filtradas, 'procedencia'));
  };

  useEffect(() => {
    cargarEstadisticas();
  }, [paisFiltro]);

  const cerrarSesion = () => {
    localStorage.removeItem('casablanca_rol');
    localStorage.removeItem('casablanca_usuario');
    router.push('/');
  };

  const maxQr = hitosRanking.length > 0 ? Math.max(...hitosRanking.map((h) => h.lecturas_qr), 1) : 1;

  return (
    <div className="min-h-screen flex bg-[#F4F7FA] text-[#111827]">
      {/* Menú Lateral Institucional */}
      <aside className="w-64 bg-[#0F2C59] text-white flex flex-col justify-between p-5 shrink-0">
        <div>
          <h1 className="font-bold text-lg mb-8">🏛️ MUNI CASABLANCA</h1>
          <nav className="space-y-2">
            <Link href="/admin/panel" className="block bg-[#1A7F3C] px-4 py-2.5 rounded-lg font-bold text-sm text-white">
              📊 Estadísticas de Turismo
            </Link>
            <Link href="/admin/hitos" className="block hover:bg-white/10 px-4 py-2.5 rounded-lg text-sm text-white">
              📍 Gestionar Rutas y Lugares
            </Link>
          </nav>
        </div>
        <div className="border-t border-white/20 pt-4">
          <p className="text-xs text-[#F8B853] font-bold">Perfil: Administración Municipal</p>
          <p className="text-[11px] text-slate-300 mt-1">Cumplimiento Ley N° 21.719 (K ≥ 5)</p>
        </div>
      </aside>

      {/* Contenido Principal */}
      <main className="flex-1 p-8 space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#0F2C59]">Resumen de Visitas y Estadísticas Comunales</h2>
            <p className="text-sm text-slate-600">Observatorio Turístico Inteligente — Datos 100% Anonimizados</p>
          </div>
          <button
            onClick={cerrarSesion}
            className="bg-[#F8B853] hover:bg-amber-400 text-[#0F2C59] font-bold px-4 py-2 rounded-lg text-sm cursor-pointer"
          >
            Cerrar Sesión
          </button>
        </div>

        {/* Barra de Filtros */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap items-end justify-between gap-4 shadow-sm">
          <div>
            <label className="block text-xs font-bold text-[#0F2C59] mb-1">
              Filtrar por País / Procedencia (Prueba K-Anonimato)
            </label>
            <select
              value={paisFiltro}
              onChange={(e) => setPaisFiltro(e.target.value)}
              className="p-2.5 rounded-lg border border-[#0F2C59] text-sm font-medium bg-[#F4F7FA] text-[#111827]"
            >
              <option value="TODOS">Todos los orígenes (18 registros)</option>
              <option value="Chile">Chile (11 registros — Cumple K ≥ 5)</option>
              <option value="Brasil">Brasil (3 registros — Prueba bloqueo K &lt; 5)</option>
              <option value="Argentina">Argentina (2 registros — Prueba bloqueo K &lt; 5)</option>
            </select>
          </div>

          <span className="text-xs font-semibold bg-green-100 text-[#1A7F3C] px-3 py-1.5 rounded-full">
            ✅ Datos sincronizados en tiempo real con Prestadores
          </span>
        </div>

        {avisoPrivacidad ? (
          <div role="alert" className="bg-amber-50 border-2 border-[#F8B853] text-[#0F2C59] p-6 rounded-xl font-bold shadow-sm">
            🛡️ {avisoPrivacidad}
          </div>
        ) : (
          <>
            {/* Fila 1: 4 Tarjetas KPI Principales */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-500 uppercase">Encuestas en Recepción</p>
                <p className="text-3xl font-extrabold text-[#0F2C59] mt-2">{totalEncuestas}</p>
                <p className="text-xs text-[#1A7F3C] font-semibold mt-1">Fichas anónimas validadas</p>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-500 uppercase">Lecturas Códigos QR</p>
                <p className="text-3xl font-extrabold text-[#1A7F3C] mt-2">{lecturasQrTotales.toLocaleString('es-CL')}</p>
                <p className="text-xs text-slate-500 mt-1">Escaneos en tótems patrimoniales</p>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-500 uppercase">Estadía Promedio</p>
                <p className="text-3xl font-extrabold text-[#0F2C59] mt-2">{estadiaPromedio} Días</p>
                <p className="text-xs text-slate-500 mt-1">Pernoctación promedio comunal</p>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-xs font-bold text-slate-500 uppercase">Visitantes por el Día</p>
                <p className="text-3xl font-extrabold text-[#0F2C59] mt-2">{porcentajePorElDia}%</p>
                <p className="text-xs text-slate-500 mt-1">Excursionistas sin pernoctación</p>
              </div>
            </div>

            {/* Fila 2: Gráficos de Motivación y Gasto Diario */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Gráfico 1: Motivación de la Visita */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-base text-[#0F2C59] mb-1">🍷 Motivación Principal de la Visita</h3>
                <p className="text-xs text-slate-500 mb-4">Distribución porcentual según encuestas en recepción</p>
                <div className="space-y-4">
                  {datosMotivacion.map((item) => (
                    <div key={item.etiqueta}>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>{item.etiqueta}</span>
                        <span className="text-[#0F2C59]">{item.cantidad} visitas ({item.porcentaje}%)</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-[#0F2C59] h-3 rounded-full transition-all duration-500"
                          style={{ width: `${item.porcentaje}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gráfico 2: Gasto Diario Estimado */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-base text-[#0F2C59] mb-1">💰 Gasto Diario Estimado por Turista</h3>
                <p className="text-xs text-slate-500 mb-4">Impacto económico directo en comercio y viñas locales</p>
                <div className="space-y-4">
                  {datosGasto.map((item) => (
                    <div key={item.etiqueta}>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>{item.etiqueta}</span>
                        <span className="text-[#1A7F3C]">{item.cantidad} personas ({item.porcentaje}%)</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-[#1A7F3C] h-3 rounded-full transition-all duration-500"
                          style={{ width: `${item.porcentaje}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Fila 3: Rango Etario, Origen y Fidelización */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Gráfico 3: Rango Etario */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-base text-[#0F2C59] mb-1">👥 Perfil por Rango Etario</h3>
                <p className="text-xs text-slate-500 mb-4">Segmentación demográfica de visitantes</p>
                <div className="space-y-3">
                  {datosEdad.map((item) => (
                    <div key={item.etiqueta}>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>{item.etiqueta}</span>
                        <span>{item.porcentaje}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2.5">
                        <div
                          className="bg-[#F8B853] h-2.5 rounded-full"
                          style={{ width: `${item.porcentaje}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gráfico 4: Origen Geográfico */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-base text-[#0F2C59] mb-1">🌎 Procedencia de Visitantes</h3>
                <p className="text-xs text-slate-500 mb-4">Turismo nacional vs. receptivo extranjero</p>
                <div className="space-y-3">
                  {datosOrigen.map((item) => (
                    <div key={item.etiqueta}>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>{item.etiqueta}</span>
                        <span>{item.cantidad} ({item.porcentaje}%)</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2.5">
                        <div
                          className="bg-[#0F2C59] h-2.5 rounded-full"
                          style={{ width: `${item.porcentaje}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Indicadores de Fidelización y Retorno */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-base text-[#0F2C59] mb-1">🔄 Fidelización e Intención de Regreso</h3>
                  <p className="text-xs text-slate-500 mb-4">Métricas clave para postulación FNDR</p>

                  <div className="space-y-4">
                    <div className="bg-[#F4F7FA] p-3.5 rounded-lg border border-slate-200">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-[#334155]">Primera Visita a Casablanca</span>
                        <span className="text-lg font-extrabold text-[#0F2C59]">{porcentajePrimeraVisita}%</span>
                      </div>
                      <div className="w-full bg-slate-300 rounded-full h-2 mt-2">
                        <div className="bg-[#0F2C59] h-2 rounded-full" style={{ width: `${porcentajePrimeraVisita}%` }} />
                      </div>
                    </div>

                    <div className="bg-[#F4F7FA] p-3.5 rounded-lg border border-slate-200">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-[#334155]">Alta Intención de Regreso</span>
                        <span className="text-lg font-extrabold text-[#1A7F3C]">{porcentajeRetornoAlto}%</span>
                      </div>
                      <div className="w-full bg-slate-300 rounded-full h-2 mt-2">
                        <div className="bg-[#1A7F3C] h-2 rounded-full" style={{ width: `${porcentajeRetornoAlto}%` }} />
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 mt-4">
                  * Base calculada sobre {totalEncuestas} registros anónimos validados.
                </p>
              </div>
            </div>

            {/* Fila 4: Ranking de Escaneos QR por Punto de Interés */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-base text-[#0F2C59] mb-1">📲 Ranking de Lecturas QR por Punto de Interés</h3>
              <p className="text-xs text-slate-500 mb-4">Trazabilidad territorial sincronizada con el catálogo de hitos</p>
              <div className="space-y-3">
                {hitosRanking.map((hito) => (
                  <div key={hito.id} className="grid grid-cols-1 md:grid-cols-12 items-center gap-2">
                    <div className="md:col-span-4 text-xs font-bold flex items-center gap-2">
                      <span>{hito.nombre}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] ${
                          hito.estado === 'Abierto' ? 'bg-green-100 text-[#1A7F3C]' : 'bg-slate-200 text-slate-600'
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